import pandas as pd
import numpy as np
import geopandas as gpd
from flask import Flask, request, jsonify
from geopy.distance import geodesic
from geopy.geocoders import Nominatim
from geopy.exc import GeocoderTimedOut, GeocoderServiceError
from dotenv import load_dotenv
from flask_cors import CORS
from haystack.dataclasses import ChatMessage
from haystack.tools import Tool
from haystack.components.agents import Agent
from haystack_integrations.components.generators.google_ai import (
    GoogleAIGeminiChatGenerator,
)

load_dotenv()

app = Flask(__name__)
CORS(app)

NFHS_INDICATORS = {
    "sanitation": "9. Population living in households that use an improved sanitation facility2 (%)",
    "diarrhea": "61. Prevalence of diarrhoea in the 2 weeks preceding the survey (%)",
    "stunting": "73. Children under 5 years who are stunted (height-for-age)18 (%)",
    "wasting": "74. Children under 5 years who are wasted (weight-for-height)18 (%)",
    "anaemia_women": "82. Non-pregnant women age 15-49 years who are anaemic (<12.0 g/dl)22 (%)",
    "anaemia_children": "81. Children age 6-59 months who are anaemic (<11.0 g/dl)22 (%)",
}


def load_datasets():
    ss_df = pd.read_csv("data/ss-2022.csv", encoding="latin1")
    ss_df["normalized_ss"] = ss_df["Total Score (Max:7500)"] / 7500

    nfhs_df = pd.read_csv("data/NFHS-5-MH-Maharashtra.csv", encoding="latin1")
    eateries_gdf = gpd.read_file("data/kml_shivbhojan_eateries.kml", driver="KML")

    shp_path = "data/Census_2011/2011_Dist.shp"
    districts_gdf = gpd.read_file(shp_path)
    if districts_gdf.crs != eateries_gdf.crs:
        districts_gdf = districts_gdf.to_crs(eateries_gdf.crs)

    mapped_eateries = gpd.sjoin(
        eateries_gdf, districts_gdf, how="left", predicate="within"
    )

    nfhs_pivot = {}
    for key, indicator_str in NFHS_INDICATORS.items():
        subset = nfhs_df[nfhs_df["Indicator"] == indicator_str][
            ["District", "NFHS-5"]
        ].copy()
        subset["NFHS-5"] = pd.to_numeric(subset["NFHS-5"], errors="coerce")
        nfhs_pivot[key] = subset.rename(columns={"NFHS-5": key})

    eateries = []
    for _, row in mapped_eateries.iterrows():
        real_district = row.get("DISTRICT", "Unknown")
        eatery_name = row.get("Eatery_Name")
        if pd.isna(eatery_name) or eatery_name == "#REF!":
            eatery_name = row.get("Name", "Unknown Eatery")
        eateries.append(
            {
                "name": eatery_name,
                "lat": row.geometry.y,
                "lon": row.geometry.x,
                "city": real_district,
                "district": real_district,
            }
        )

    return pd.DataFrame(eateries), ss_df, nfhs_pivot, districts_gdf, mapped_eateries


eateries_df, ss_df, nfhs_pivot, districts_gdf, mapped_eateries = load_datasets()

dist_sanitation = nfhs_pivot["sanitation"]
dist_diarrhea = nfhs_pivot["diarrhea"]


def _nfhs_val(key: str, district_upper: str, default: float) -> float:
    df = nfhs_pivot[key]
    match = df[df["District"].str.upper() == district_upper]
    if not match.empty and pd.notna(match[key].iloc[0]):
        return float(match[key].iloc[0])
    return default


def calculate_safety_score(row):
    W_SS, W_NFHS, W_DIARRHEA = 0.5, 0.3, 0.2
    target_name = str(row["district"]).upper()

    city_match = ss_df[ss_df["City Name"].str.upper() == target_name]
    city_score = city_match["normalized_ss"].iloc[0] if not city_match.empty else 0.5

    dist_san = _nfhs_val("sanitation", target_name, 50.0) / 100
    dist_dia = _nfhs_val("diarrhea", target_name, 10.0) / 100

    score = (W_SS * city_score) + (W_NFHS * dist_san) + (W_DIARRHEA * (1 - dist_dia))
    return round(score * 10, 2)


eateries_df["safety_score"] = eateries_df.apply(calculate_safety_score, axis=1)


def _pop_col(gdf: gpd.GeoDataFrame) -> str:
    for candidate in ["TOT_P", "TOT_POP", "POPULATION", "POP_TOTAL", "POP"]:
        if candidate in gdf.columns:
            return candidate
    numeric_cols = gdf.select_dtypes(include=[np.number]).columns.tolist()
    return numeric_cols[0] if numeric_cols else None


def build_dashboard() -> list[dict]:
    pop_col = _pop_col(districts_gdf)

    centre_counts = (
        eateries_df.groupby("district").size().reset_index(name="centre_count")
    )

    all_districts = (
        districts_gdf[["DISTRICT", pop_col]].copy()
        if pop_col
        else districts_gdf[["DISTRICT"]].copy()
    )
    all_districts = all_districts.rename(columns={"DISTRICT": "district"})
    if pop_col:
        all_districts = all_districts.rename(columns={pop_col: "population"})
    else:
        all_districts["population"] = None

    df = all_districts.merge(centre_counts, on="district", how="left")
    df["centre_count"] = df["centre_count"].fillna(0).astype(int)

    if pop_col:
        df["population"] = pd.to_numeric(df["population"], errors="coerce")
        df["centres_per_lakh"] = df.apply(
            lambda r: (
                round((r["centre_count"] / r["population"]) * 100000, 2)
                if pd.notna(r["population"]) and r["population"] > 0
                else None
            ),
            axis=1,
        )
    else:
        df["centres_per_lakh"] = None

    rows = []
    for _, row in df.iterrows():
        d = str(row["district"])
        d_up = d.upper()

        avg_safety = eateries_df[eateries_df["district"] == d]["safety_score"].mean()

        sanitation = _nfhs_val("sanitation", d_up, None)
        diarrhea = _nfhs_val("diarrhea", d_up, None)
        stunting = _nfhs_val("stunting", d_up, None)
        wasting = _nfhs_val("wasting", d_up, None)
        anaemia_women = _nfhs_val("anaemia_women", d_up, None)
        anaemia_children = _nfhs_val("anaemia_children", d_up, None)

        vuln_score = _compute_vulnerability(
            sanitation, diarrhea, stunting, anaemia_women
        )

        coverage_gap = _compute_coverage_gap(
            centre_count=int(row["centre_count"]),
            population=row.get("population"),
            vulnerability=vuln_score,
        )

        rows.append(
            {
                "district": d,
                "population": (
                    int(row["population"]) if pd.notna(row.get("population")) else None
                ),
                "centre_count": int(row["centre_count"]),
                "centres_per_lakh": (
                    row["centres_per_lakh"]
                    if pd.notna(row.get("centres_per_lakh"))
                    else None
                ),
                "avg_safety_score": (
                    round(avg_safety, 2) if pd.notna(avg_safety) else None
                ),
                "sanitation_percent": sanitation,
                "diarrhea_percent": diarrhea,
                "stunting_percent": stunting,
                "wasting_percent": wasting,
                "anaemia_women_percent": anaemia_women,
                "anaemia_children_percent": anaemia_children,
                "vulnerability_index": vuln_score,
                "coverage_gap_score": coverage_gap,
                "priority_tier": _priority_tier(coverage_gap),
            }
        )

    return sorted(rows, key=lambda x: (x["coverage_gap_score"] or 0), reverse=True)


def _compute_vulnerability(
    sanitation, diarrhea, stunting, anaemia_women
) -> float | None:
    components = []
    if sanitation is not None:
        components.append(1 - sanitation / 100)
    if diarrhea is not None:
        components.append(diarrhea / 100)
    if stunting is not None:
        components.append(stunting / 100)
    if anaemia_women is not None:
        components.append(anaemia_women / 100)
    if not components:
        return None
    return round(np.mean(components) * 10, 2)


def _compute_coverage_gap(
    centre_count: int,
    population,
    vulnerability: float | None,
) -> float | None:
    if vulnerability is None:
        return None
    if population and population > 0:
        centres_per_lakh = (centre_count / population) * 100000
        need_score = min(centres_per_lakh / 10, 1.0)
        coverage_deficit = 1 - need_score
    else:
        coverage_deficit = 1.0 if centre_count == 0 else 0.5

    gap = (0.6 * vulnerability / 10) + (0.4 * coverage_deficit)
    return round(gap * 10, 2)


def _priority_tier(gap: float | None) -> str:
    if gap is None:
        return "Unknown"
    if gap >= 7:
        return "Critical"
    if gap >= 5:
        return "High"
    if gap >= 3:
        return "Moderate"
    return "Low"


_dashboard_cache: list[dict] | None = None


def get_dashboard_data() -> list[dict]:
    global _dashboard_cache
    if _dashboard_cache is None:
        _dashboard_cache = build_dashboard()
    return _dashboard_cache


_geolocator = Nominatim(user_agent="shivbhojan-assistant")


def geocode_location(place: str) -> dict:
    query = place if "maharashtra" in place.lower() else f"{place}, Maharashtra, India"
    try:
        location = _geolocator.geocode(query, timeout=10)
        if location:
            return {
                "lat": location.latitude,
                "lon": location.longitude,
                "display_name": location.address,
            }
        return {"error": f"Could not find coordinates for '{place}'"}
    except (GeocoderTimedOut, GeocoderServiceError) as e:
        return {"error": str(e)}


def get_safest_near_location(
    lat: float, lon: float, radius_km: float = 5.0
) -> list[dict]:
    user_pos = (lat, lon)
    df_copy = eateries_df.copy()
    df_copy["distance"] = df_copy.apply(
        lambda x: geodesic(user_pos, (x["lat"], x["lon"])).km, axis=1
    )
    nearby = df_copy[df_copy["distance"] < radius_km].sort_values(
        by="safety_score", ascending=False
    )
    return nearby.head(5).to_dict(orient="records")


def get_safest_by_city(city: str) -> list[dict]:
    mask = eateries_df["city"].str.upper() == city.upper()
    if mask.sum() == 0 and "district" in eateries_df.columns:
        mask = eateries_df["district"].str.upper() == city.upper()
    matched = eateries_df[mask]
    if matched.empty:
        matched = eateries_df[
            eateries_df["city"].str.upper().str.contains(city.upper(), na=False)
        ]
    if matched.empty and "district" in eateries_df.columns:
        matched = eateries_df[
            eateries_df["district"].str.upper().str.contains(city.upper(), na=False)
        ]
    if matched.empty:
        return []
    return (
        matched.sort_values(by="safety_score", ascending=False)
        .head(5)
        .to_dict(orient="records")
    )


def get_health_stats(district_name: str) -> dict:
    d = district_name.upper()
    return {
        "sanitation_percent": _nfhs_val("sanitation", d, None),
        "diarrhea_percent": _nfhs_val("diarrhea", d, None),
        "stunting_percent": _nfhs_val("stunting", d, None),
        "wasting_percent": _nfhs_val("wasting", d, None),
        "anaemia_women_percent": _nfhs_val("anaemia_women", d, None),
        "anaemia_children_percent": _nfhs_val("anaemia_children", d, None),
        "open_defecation_percent": _nfhs_val("open_defecation", d, None),
    }


@app.route("/safest-near-me", methods=["GET"])
def safest_near_me():
    user_lat = float(request.args.get("lat"))
    user_lon = float(request.args.get("lon"))
    radius_km = float(request.args.get("radius_km", 5.0))
    return jsonify(get_safest_near_location(user_lat, user_lon, radius_km))


@app.route("/safest-in-city", methods=["GET"])
def safest_in_city():
    city = request.args.get("city", "").strip()
    if not city:
        return jsonify({"error": "city parameter required"}), 400
    return jsonify(get_safest_by_city(city))


@app.route("/api/health-dashboard", methods=["GET"])
def health_dashboard():
    tier_filter = request.args.get("tier")
    data = get_dashboard_data()
    if tier_filter:
        data = [r for r in data if r["priority_tier"].lower() == tier_filter.lower()]
    return jsonify(data)


tools = [
    Tool(
        name="geocode_location",
        description=(
            "Converts a place name, neighbourhood, area, or address into latitude and longitude coordinates. "
            "Use this whenever the user mentions a location by name (e.g. 'Bibwewadi', 'Dadar', 'Nashik bus stand') "
            "but no lat/lon is available. Always call this before get_safest_near_location when coordinates are missing."
        ),
        function=geocode_location,
        parameters={
            "type": "object",
            "properties": {
                "place": {
                    "type": "string",
                    "description": "The place name, neighbourhood, or address to geocode",
                },
            },
            "required": ["place"],
        },
    ),
    Tool(
        name="get_safest_near_location",
        description="Finds the safest Shivbhojan eateries near a specific latitude and longitude within a radius in kilometers.",
        function=get_safest_near_location,
        parameters={
            "type": "object",
            "properties": {
                "lat": {"type": "number", "description": "Latitude of the location"},
                "lon": {"type": "number", "description": "Longitude of the location"},
                "radius_km": {
                    "type": "number",
                    "description": "Search radius in kilometers",
                    "default": 5.0,
                },
            },
            "required": ["lat", "lon"],
        },
    ),
    Tool(
        name="get_safest_by_city",
        description="Finds the safest Shivbhojan eateries in a specific city or district in Maharashtra.",
        function=get_safest_by_city,
        parameters={
            "type": "object",
            "properties": {
                "city": {
                    "type": "string",
                    "description": "Name of the city or district",
                },
            },
            "required": ["city"],
        },
    ),
    Tool(
        name="get_health_stats",
        description=(
            "Returns comprehensive local health statistics for a given district in Maharashtra, including "
            "sanitation, diarrhea, stunting, wasting, and anaemia rates from NFHS-5."
        ),
        function=get_health_stats,
        parameters={
            "type": "object",
            "properties": {
                "district_name": {
                    "type": "string",
                    "description": "Name of the district",
                },
            },
            "required": ["district_name"],
        },
    ),
]

SYS_INSTRUCT = (
    "You are a multilingual AI assistant for the Maharashtra Shivbhojan Thali scheme. "
    "Respond fully in the user's language - do not mix languages. "
    "If the user writes in Marathi (मराठी), respond ONLY in Marathi. "
    "If the user writes in Hindi (हिंदी), respond ONLY in Hindi. "
    "If the user writes in English, respond ONLY in English.\n\n"
    "=== LOCATION RESOLUTION INSTRUCTIONS ===\n"
    "When the user asks for nearby or nearest centres and mentions a place name but no coordinates are provided, "
    "you MUST first call the geocode_location tool with that place name to get its lat/lon, "
    "then call get_safest_near_location with those coordinates. "
    "Never ask the user for coordinates — resolve them yourself using geocode_location.\n\n"
    "=== SHIVBHOJAN SCHEME KNOWLEDGE ===\n"
    "The Mukhyamantri Shivbhojan Thali Yojana was launched by the Maharashtra government on 26 January 2020. "
    "It provides nutritious, subsidised meals to workers, labourers, poor, and homeless citizens across Maharashtra. "
    "A thali costs only ₹10 for the general public. It is FREE (₹0) for COVID-19 patients (as extended during the pandemic), "
    "daily-wage workers on production of a labour card, and BPL cardholders in some districts.\n"
    "The thali includes: two chapatis (rotis), rice, dal (lentil curry), one vegetable sabzi, and pickle (loncha). "
    "It is a balanced, freshly cooked meal meeting basic nutritional requirements.\n"
    "The scheme is operated through government-run Shivbhojan kendras (centres) located near bus stands, railway stations, "
    "government hospitals, and market areas in urban and semi-urban areas of Maharashtra. "
    "As of 2024, over 900 centres operate statewide. "
    "The scheme is managed by the Food, Civil Supplies and Consumer Protection Department of Maharashtra.\n"
    "Eligibility: Any person in need can avail a Shivbhojan thali. No proof or identity document is required. "
    "The centres are open on all working days, typically from 12:00 PM to 2:00 PM for lunch.\n"
    "Nutritional context: Each thali provides approximately 600–700 kcal and is designed to address hunger and malnutrition "
    "among urban poor. Maharashtra's NFHS-5 data shows sanitation and diarrhoea prevalence vary by district, "
    "affecting food safety — this app incorporates those factors into a safety score for each eatery.\n"
    "Marathi name: मुख्यमंत्री शिवभोजन थाळी योजना. Hindi name: मुख्यमंत्री शिवभोजन थाली योजना.\n"
    "=== END KNOWLEDGE ===\n\n"
    "Use the tools to answer questions about nearest centres, city centres, or local health stats. "
    "Keep responses concise and helpful. Always maintain the responded language throughout."
)


@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.json or {}
    text = data.get("text", "")
    lat = data.get("lat")
    lon = data.get("lon")
    image_base64 = data.get("image")
    language = data.get("language", "en").lower()

    if language not in ["en", "hi", "mr"]:
        language = "en"

    sys_instruct = SYS_INSTRUCT

    lang_instructions = {
        "en": "You MUST respond in English only.",
        "hi": "You MUST respond in Hindi (हिंदी) only. Never use English or Marathi unless the user explicitly requests it.",
        "mr": "You MUST respond in Marathi (मराठी) only. Never use English or Hindi unless the user explicitly requests it.",
    }

    sys_instruct = lang_instructions[language] + "\n\n" + sys_instruct

    if lat and lon:
        sys_instruct += f"\nThe user is currently at lat: {lat}, lon: {lon}."

    agent = Agent(
        chat_generator=GoogleAIGeminiChatGenerator(model="gemini-2.5-flash"),
        tools=tools,
        system_prompt=sys_instruct,
    )

    if image_base64:
        image_data = image_base64.split(",")[1] if "," in image_base64 else image_base64
        message = ChatMessage.from_user(
            content=[
                {
                    "type": "image",
                    "image": {
                        "type": "base64",
                        "media_type": "image/jpeg",
                        "data": image_data,
                    },
                },
                {"type": "text", "text": text if text else "Analyze this image."},
            ]
        )
    else:
        message = ChatMessage.from_user(text)

    try:
        result = agent.run(messages=[message])
        reply = result["messages"][-1].text
        return jsonify({"reply": reply})
    except Exception as e:
        return jsonify({"reply": f"Error: {str(e)}"}), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)
