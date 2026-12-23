
from pathlib import Path

import joblib
import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score
)

# =====================================
# 1. PROJECT DIRECTORIES
# =====================================

PROJECT_DIR = Path(__file__).resolve().parent.parent.parent

DATA_DIR = PROJECT_DIR / "dataset" / "raw"
MODEL_DIR = PROJECT_DIR / "models"

MODEL_DIR.mkdir(parents=True, exist_ok=True)

# =====================================
# 2. LOAD V2 DATASET
# =====================================

DATASET_PATH = DATA_DIR / "o_level_students_v2.csv"

df = pd.read_csv(DATASET_PATH)

TARGET = "recommended_a_level_combination"

print("O-LEVEL V2 DATASET")
print("=" * 60)
print("Records:", len(df))
print("Features:", len(df.columns))
print("Target distribution:")
print(df[TARGET].value_counts())

# Remove identifiers and target from input features
X = df.drop(columns=[
    TARGET,
    "student_id",
    "academic_year"
])

y = df[TARGET]

# =====================================
# 3. TRAIN/TEST SPLIT
# =====================================

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

print("\nTRAINING RECORDS:", len(X_train))
print("TEST RECORDS:", len(X_test))

# =====================================
# 4. MODEL TRAINING FUNCTION
# =====================================

def train_and_evaluate(X_train, X_test, y_train, y_test, name):

    print("\n" + "=" * 70)
    print(f"TRAINING MODEL: {name}")
    print("=" * 70)

    numerical_features = X_train.select_dtypes(
        include=["number"]
    ).columns.tolist()

    categorical_features = X_train.select_dtypes(
        exclude=["number"]
    ).columns.tolist()

    numerical_pipeline = Pipeline([
        ("imputer", SimpleImputer(strategy="median"))
    ])

    categorical_pipeline = Pipeline([
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("encoder", OneHotEncoder(handle_unknown="ignore"))
    ])

    preprocessor = ColumnTransformer([
        ("numerical", numerical_pipeline, numerical_features),
        ("categorical", categorical_pipeline, categorical_features)
    ])

    model = Pipeline([
        ("preprocessor", preprocessor),
        ("classifier", RandomForestClassifier(
            n_estimators=200,
            random_state=42,
            class_weight="balanced",
            min_samples_leaf=2,
            n_jobs=-1
        ))
    ])

    model.fit(X_train, y_train)

    predictions = model.predict(X_test)

    accuracy = accuracy_score(y_test, predictions)

    macro_f1 = f1_score(
        y_test,
        predictions,
        average="macro"
    )

    print("\nACCURACY:", round(accuracy, 4))
    print("MACRO F1:", round(macro_f1, 4))

    print("\nCLASSIFICATION REPORT")
    print(classification_report(
        y_test,
        predictions,
        zero_division=0
    ))

    labels = sorted(y.unique())

    print("\nCONFUSION MATRIX")
    print(confusion_matrix(
        y_test,
        predictions,
        labels=labels
    ))

    output_path = MODEL_DIR / f"{name}.pkl"

    joblib.dump(model, output_path)

    print("\nMODEL SAVED:", output_path)

    return {
        "model": name,
        "accuracy": accuracy,
        "macro_f1": macro_f1
    }


# =====================================
# 5. EXPERIMENT A: ACADEMIC ONLY
# =====================================

X_train_academic = X_train.drop(
    columns=["career_interest"]
)

X_test_academic = X_test.drop(
    columns=["career_interest"]
)

academic_results = train_and_evaluate(
    X_train_academic,
    X_test_academic,
    y_train,
    y_test,
    "olevel_v2_academic_only"
)

# =====================================
# 6. EXPERIMENT B: ACADEMIC + CAREER
# =====================================

career_results = train_and_evaluate(
    X_train,
    X_test,
    y_train,
    y_test,
    "olevel_v2_with_career"
)

# =====================================
# 7. FINAL COMPARISON
# =====================================

comparison = pd.DataFrame([
    academic_results,
    career_results
])

print("\n" + "=" * 70)
print("FINAL MODEL COMPARISON")
print("=" * 70)

print(
    comparison[
        ["model", "accuracy", "macro_f1"]
    ].round(4).to_string(index=False)
)

print("\nO-LEVEL V2 EXPERIMENTS COMPLETED.")
