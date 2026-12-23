
from pathlib import Path
import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score,
    balanced_accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score
)

# =====================================
# 1. PROJECT DIRECTORIES
# =====================================

PROJECT_DIR = Path(__file__).resolve().parent.parent.parent

DATA_DIR = PROJECT_DIR / "dataset" / "raw"
MODEL_DIR = PROJECT_DIR / "models"
REPORT_DIR = PROJECT_DIR / "reports"

REPORT_DIR.mkdir(parents=True, exist_ok=True)


# =====================================
# 2. EVALUATION FUNCTION
# =====================================

def evaluate_model(name, X_test, y_test, model, binary=False):

    predictions = model.predict(X_test)

    results = {
        "Model": name,
        "Accuracy": accuracy_score(y_test, predictions),
        "Balanced Accuracy": balanced_accuracy_score(
            y_test, predictions
        ),
        "Precision (weighted)": precision_score(
            y_test, predictions, average="weighted", zero_division=0
        ),
        "Recall (weighted)": recall_score(
            y_test, predictions, average="weighted", zero_division=0
        ),
        "F1 (weighted)": f1_score(
            y_test, predictions, average="weighted", zero_division=0
        )
    }

    if binary:
        probabilities = model.predict_proba(X_test)[:, 1]
        results["ROC-AUC"] = roc_auc_score(
            y_test, probabilities
        )

    return results


# =====================================
# 3. LOAD O-LEVEL MODEL AND DATA
# =====================================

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


# =====================================
# 4. LOAD A-LEVEL MODEL AND DATA
# =====================================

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


# =====================================
# 5. EVALUATE BOTH MODELS
# =====================================

o_results = evaluate_model(
    "O-Level Recommendation",
    X_o_test,
    y_o_test,
    o_model
)

a_results = evaluate_model(
    "A-Level Exam Success",
    X_a_test,
    y_a_test,
    a_model,
    binary=True
)


# =====================================
# 6. CREATE COMPARISON TABLE
# =====================================

comparison = pd.DataFrame([
    o_results,
    a_results
])

print("\nMODEL PERFORMANCE COMPARISON")
print("=" * 70)
print(comparison.to_string(index=False))


# =====================================
# 7. SAVE REPORT
# =====================================

comparison.to_csv(
    REPORT_DIR / "model_comparison.csv",
    index=False
)

print("\nEvaluation report saved successfully!")
