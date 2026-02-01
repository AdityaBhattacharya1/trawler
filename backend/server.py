import pandas as pd
import xml.etree.ElementTree as ET
from flask import Flask, request, jsonify
from geopy.distance import geodesic
import geopandas as gpd
from shapely.geometry import Point

app = Flask(__name__)


def load_datasets():
    # city level sanitation
    ss_df = pd.read_csv("data/ss-2022.csv", encoding="latin1")
    ss_df["normalized_ss"] = ss_df["Total Score (Max:7500)"] / 7500

    # district level health
    nfhs_df = pd.read_csv("data/NFHS-5-MH-Maharashtra.csv", encoding="latin1")
    eateries_gdf = gpd.read_file("data/kml_shivbhojan_eateries.kml", driver="KML")

    shp_path = "data/Census_2011/2011_Dist.shp"
    districts_gdf = gpd.read_file(shp_path)
    if districts_gdf.crs != eateries_gdf.crs:
        districts_gdf = districts_gdf.to_crs(eateries_gdf.crs)

    mapped_eateries = gpd.sjoin(
        eateries_gdf, districts_gdf, how="left", predicate="within"
    )

    # to me these seem to be the most relevant indicators, could be adjusted
    sanitation_indicator = "9. Population living in households that use an improved sanitation facility2 (%)"
    diarrhea_indicator = (
        "61. Prevalence of diarrhoea in the 2 weeks preceding the survey (%)"
    )

    dist_sanitation = nfhs_df[nfhs_df["Indicator"] == sanitation_indicator][
        ["District", "NFHS-5"]
    ]
    dist_diarrhea = nfhs_df[nfhs_df["Indicator"] == diarrhea_indicator][
        ["District", "NFHS-5"]
    ]

    eateries = []
    for index, row in mapped_eateries.iterrows():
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

    return (
        pd.DataFrame(eateries),
        ss_df,
        dist_sanitation,
        dist_diarrhea,
        mapped_eateries,
    )


eateries_df, ss_df, dist_sanitation, dist_diarrhea, mapped_eateries = load_datasets()


def calculate_safety_score(row):
    # weights
    W_SS, W_NFHS, W_DIARRHEA = 0.5, 0.3, 0.2

    target_name = str(row["district"]).upper()

    city_match = ss_df[ss_df["City Name"].str.upper() == target_name]
    city_score = city_match["normalized_ss"].iloc[0] if not city_match.empty else 0.5

    dist_san = (
        float(
            dist_sanitation[dist_sanitation["District"].str.upper() == target_name][
                "NFHS-5"
            ].iloc[0]
        )
        / 100
        if not dist_sanitation[
            dist_sanitation["District"].str.upper() == target_name
        ].empty
        else 0.5
    )
    dist_dia = (
        float(
            dist_diarrhea[dist_diarrhea["District"].str.upper() == target_name][
                "NFHS-5"
            ].iloc[0]
        )
        / 100
        if not dist_diarrhea[dist_diarrhea["District"].str.upper() == target_name].empty
        else 0.1
    )

    score = (W_SS * city_score) + (W_NFHS * dist_san) + (W_DIARRHEA * (1 - dist_dia))
    return round(score * 10, 2)


eateries_df["safety_score"] = eateries_df.apply(calculate_safety_score, axis=1)


@app.route("/safest-near-me", methods=["GET"])
def get_safest():
    user_lat = float(request.args.get("lat"))
    user_lon = float(request.args.get("lon"))
    radius_km = float(request.args.get("radius_km", 5.0))
    user_pos = (user_lat, user_lon)

    eateries_df["distance"] = eateries_df.apply(
        lambda x: geodesic(user_pos, (x["lat"], x["lon"])).km, axis=1
    )

    nearby = eateries_df[eateries_df["distance"] < radius_km].sort_values(
        by="safety_score", ascending=False
    )

    return jsonify(nearby.head(5).to_dict(orient="records"))


if __name__ == "__main__":
    app.run(debug=True, port=5000)
