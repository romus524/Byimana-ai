
from pathlib import Path
import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, confusion_matrix

PROJECT_DIR = Path(__file__).resolve().parent.parent.parent

DATA_DIR = PROJECT_DIR / "dataset" / "raw"
MODEL_DIR = PROJECT_DIR / "models"
REPORT_DIR = PROJECT_DIR / "reports"

REPORT_DIR.mkdir(parents=True, exist_ok=True)


def analyze_model(name, X_test, y_test, model):

    predictions = model.predict(X_test)

    print("\n" + "=" * 65)
    print(name)
    print("=" * 65)

    print("\nCONFUSION MATRIX")
    print(confusion_matrix(y_test, predictions))

    print("\nCLASSIFICATION REPORT")
    print(classification_report(
        y_test,
        predictions,
        zero_division=0
    ))

    errors = pd.DataFrame({
        "Actual": y_test.values,
        "Predicted": predictions
    })

    errors = errors[errors["Actual"] != errors["Predicted"]]

    errors.to_csv(
        REPORT_DIR / f"{name.lower().replace(' ', '_')}_errors.csv",
        index=False
    )

    print("Incorrect predictions:", len(errors))


# O-LEVEL

o_df = pd.read_csv(DATA_DIR / "o_level_students.csv")

X_o = o_df.drop(columns=[
    "recommended_a_level_combination",
    "student_id",
    "academic_year"
])

y_o = o_df["recommended_a_level_combination"]

X_o_train, X_o_test, y_o_train, y_o_test = train_test_split(
    X_o,
    y_o,
    test_size=0.20,
    random_state=42,
    stratify=y_o
)

o_model = joblib.load(
    MODEL_DIR / "olevel_recommendation_model.pkl"
)

analyze_model(
    "O-Level Model",
    X_o_test,
    y_o_test,
    o_model
)


# A-LEVEL

a_df = pd.read_csv(DATA_DIR / "a_level_students.csv")

X_a = a_df.drop(columns=[
    "national_exam_success",
    "student_id",
    "academic_year"
])

y_a = a_df["national_exam_success"]

X_a_train, X_a_test, y_a_train, y_a_test = train_test_split(
    X_a,
    y_a,
    test_size=0.20,
    random_state=42,
    stratify=y_a
)

a_model = joblib.load(
    MODEL_DIR / "alevel_success_model.pkl"
)

analyze_model(
    "A-Level Model",
    X_a_test,
    y_a_test,
    a_model
)

print("\nError analysis completed!")
