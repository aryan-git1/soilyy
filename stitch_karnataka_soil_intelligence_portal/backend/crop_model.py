from __future__ import annotations

import csv
import math
from functools import lru_cache
from pathlib import Path
from typing import Any

from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
from sklearn.model_selection import train_test_split

DATASET_PATH = Path(__file__).resolve().parent / "ml_data" / "Crop_recommendation.csv"
FEATURE_COLUMNS = ("N", "P", "K", "temperature", "humidity", "ph", "rainfall")
INPUT_FIELDS = {
    "N": "n",
    "P": "p",
    "K": "k",
    "temperature": "temp",
    "humidity": "relative_humidity",
    "ph": "ph",
    "rainfall": "model_rainfall_mm",
}
DISPLAY_NAMES = {
    "N": "Nitrogen",
    "P": "Phosphorus",
    "K": "Potassium",
    "temperature": "Temperature",
    "humidity": "Ambient relative humidity",
    "ph": "pH",
    "rainfall": "Dataset rainfall (period unspecified)",
}
CROP_DISPLAY_NAMES = {
    "blackgram": "Black Gram",
    "kidneybeans": "Kidney Beans",
    "mothbeans": "Moth Beans",
    "mungbean": "Mung Bean",
    "pigeonpeas": "Pigeon Peas",
}


@lru_cache(maxsize=1)
def _load_model() -> tuple[RandomForestClassifier, dict[str, tuple[float, float]], float]:
    features: list[list[float]] = []
    labels: list[str] = []
    with DATASET_PATH.open(newline="", encoding="utf-8") as dataset_file:
        reader = csv.DictReader(dataset_file)
        if reader.fieldnames is None or not set(FEATURE_COLUMNS + ("label",)).issubset(reader.fieldnames):
            raise ValueError("The crop recommendation dataset is missing required columns")
        for row in reader:
            values = [float(row[column]) for column in FEATURE_COLUMNS]
            if not all(math.isfinite(value) for value in values):
                raise ValueError("The crop recommendation dataset contains a non-finite feature")
            label = (row["label"] or "").strip()
            if not label:
                raise ValueError("The crop recommendation dataset contains an empty crop label")
            features.append(values)
            labels.append(label)

    if not features:
        raise ValueError("The crop recommendation dataset is empty")

    train_features, holdout_features, train_labels, holdout_labels = train_test_split(
        features,
        labels,
        test_size=0.2,
        random_state=42,
        stratify=labels,
    )
    holdout_model = RandomForestClassifier(
        n_estimators=200,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=1,
    )
    holdout_model.fit(train_features, train_labels)
    holdout_accuracy = float(accuracy_score(holdout_labels, holdout_model.predict(holdout_features)))

    model = RandomForestClassifier(
        n_estimators=200,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=1,
    )
    model.fit(features, labels)
    feature_ranges = {
        column: (
            min(row[index] for row in features),
            max(row[index] for row in features),
        )
        for index, column in enumerate(FEATURE_COLUMNS)
    }
    return model, feature_ranges, holdout_accuracy


def predict_experimental_crop(inputs: dict[str, Any]) -> dict[str, Any]:
    missing = [
        DISPLAY_NAMES[column]
        for column, input_field in INPUT_FIELDS.items()
        if inputs.get(input_field) is None
    ]
    if missing:
        return {
            "available": False,
            "reason": "Add the separate climate inputs to see experimental crop suggestions.",
            "missing_fields": missing,
            "suggestions": [],
        }

    model, feature_ranges, holdout_accuracy = _load_model()
    feature_values = {
        column: float(inputs[input_field])
        for column, input_field in INPUT_FIELDS.items()
    }
    out_of_range = [
        {
            "feature": DISPLAY_NAMES[column],
            "value": feature_values[column],
            "minimum": feature_ranges[column][0],
            "maximum": feature_ranges[column][1],
        }
        for column in FEATURE_COLUMNS
        if not feature_ranges[column][0] <= feature_values[column] <= feature_ranges[column][1]
    ]
    if out_of_range:
        return {
            "available": False,
            "reason": "One or more measurements fall outside this dataset's observed range; no ML suggestion was generated.",
            "out_of_range_features": out_of_range,
            "suggestions": [],
        }

    ordered_values = [feature_values[column] for column in FEATURE_COLUMNS]
    vote_shares = model.predict_proba([ordered_values])[0]
    ranked_votes = sorted(
        (
            (str(label), float(share))
            for label, share in zip(model.classes_, vote_shares)
            if float(share) > 0
        ),
        key=lambda item: (-item[1], item[0]),
    )[:3]
    suggestions = [
        {
            "crop": CROP_DISPLAY_NAMES.get(label, label.title()),
            "tree_vote_share_percent": round(share * 100, 1),
        }
        for label, share in ranked_votes
    ]
    return {
        "available": True,
        "evaluation": {
            "method": "stratified 20% holdout from this dataset",
            "accuracy_percent": round(holdout_accuracy * 100, 1),
        },
        "suggestions": suggestions,
    }
