
from pathlib import Path
import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression

from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    balanced_accuracy_score,
    roc_auc_score
)

# =====================================
# 1. DIRECTORIES
# =====================================

PROJECT_DIR = Path(__file__).resolve().parent.parent.parent

DATA_DIR = PROJECT_DIR / "dataset" / "raw"
MODEL_DIR = PROJECT_DIR / "models"
REPORT_DIR = PROJECT_DIR / "reports"

MODEL_DIR.mkdir(parents=True, exist_ok=True)
REPORT_DIR.mkdir(parents=True, exist_ok=True)

# =====================================
# 2. LOAD DATA
# =====================================

df = pd.read_csv(DATA_DIR / "a_level_students.csv")

X = df.drop(columns=[
    "national_exam_success",
    "student_id",
    "academic_year"
])

y = df["national_exam_success"]

# =====================================
# 3. SPLIT DATA
# =====================================

X_train_val, X_test, y_train_val, y_test = train_test_split(
    X, y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

X_train, X_val, y_train, y_val = train_test_split(
    X_train_val,
    y_train_val,
    test_size=0.25,
    random_state=42,
    stratify=y_train_val
)

# =====================================
# 4. FEATURE TYPES
# =====================================

numerical_features = X.select_dtypes(
    include=["number"]
).columns.tolist()

categorical_features = X.select_dtypes(
    exclude=["number"]
).columns.tolist()

# =====================================
# 5. PREPROCESSING
# =====================================

numerical_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="median")),
    ("scaler", StandardScaler())
])

categorical_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="most_frequent")),
    ("encoder", OneHotEncoder(handle_unknown="ignore"))
])

preprocessor = ColumnTransformer([
    ("numerical", numerical_pipeline, numerical_features),
    ("categorical", categorical_pipeline, categorical_features)
])

# =====================================
# 6. BUILD MODEL
# =====================================

model = Pipeline([
    ("preprocessor", preprocessor),
    ("classifier", LogisticRegression(
        class_weight="balanced",
        max_iter=2000
    ))
])

# =====================================
# 7. TRAIN
# =====================================

model.fit(X_train, y_train)

# =====================================
# 8. VALIDATION EVALUATION
# =====================================

val_predictions = model.predict(X_val)
val_probabilities = model.predict_proba(X_val)[:, 1]

print("VALIDATION RESULTS")
print(classification_report(
    y_val,
    val_predictions,
    zero_division=0
))

print("Balanced accuracy:",
      balanced_accuracy_score(y_val, val_predictions))

print("ROC-AUC:",
      roc_auc_score(y_val, val_probabilities))

# =====================================
# 9. FINAL TEST EVALUATION
# =====================================

test_predictions = model.predict(X_test)
test_probabilities = model.predict_proba(X_test)[:, 1]

print("\nFINAL TEST RESULTS")
print(classification_report(
    y_test,
    test_predictions,
    zero_division=0
))

print("Confusion matrix:")
print(confusion_matrix(y_test, test_predictions))

print("Balanced accuracy:",
      balanced_accuracy_score(y_test, test_predictions))

print("ROC-AUC:",
      roc_auc_score(y_test, test_probabilities))

# =====================================
# 10. SAVE MODEL
# =====================================

joblib.dump(
    model,
    MODEL_DIR / "alevel_logistic_regression_candidate.pkl"
)

print("\nExperimental candidate saved successfully!")
