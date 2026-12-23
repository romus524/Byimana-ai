
from pathlib import Path
import pandas as pd
import joblib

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
    balanced_accuracy_score,
    roc_auc_score
)

# =====================================
# 1. PROJECT DIRECTORIES
# =====================================

PROJECT_DIR = Path(__file__).resolve().parent.parent.parent

DATA_DIR = PROJECT_DIR / "dataset" / "raw"
MODEL_DIR = PROJECT_DIR / "models"

MODEL_DIR.mkdir(parents=True, exist_ok=True)


# =====================================
# 2. LOAD DATASET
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

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)


# =====================================
# 4. IDENTIFY FEATURE TYPES
# =====================================

numerical_features = X.select_dtypes(
    include=["number"]
).columns.tolist()

categorical_features = X.select_dtypes(
    exclude=["number"]
).columns.tolist()


# =====================================
# 5. BUILD PREPROCESSOR
# =====================================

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


# =====================================
# 6. BUILD MODEL PIPELINE
# =====================================

model = Pipeline([
    ("preprocessor", preprocessor),
    ("classifier", RandomForestClassifier(
        n_estimators=200,
        random_state=42,
        class_weight="balanced"
    ))
])


# =====================================
# 7. TRAIN MODEL
# =====================================

print("Training A-Level model...")

model.fit(X_train, y_train)


# =====================================
# 8. MAKE PREDICTIONS
# =====================================

predictions = model.predict(X_test)

probabilities = model.predict_proba(X_test)[:, 1]


# =====================================
# 9. EVALUATE MODEL
# =====================================

print("\nACCURACY:")
print(accuracy_score(y_test, predictions))

print("\nBALANCED ACCURACY:")
print(balanced_accuracy_score(y_test, predictions))

print("\nCLASSIFICATION REPORT:")
print(classification_report(
    y_test,
    predictions,
    zero_division=0
))

print("\nCONFUSION MATRIX:")
print(confusion_matrix(y_test, predictions))

print("\nROC-AUC:")
print(roc_auc_score(y_test, probabilities))


# =====================================
# 10. SAVE MODEL
# =====================================

joblib.dump(
    model,
    MODEL_DIR / "alevel_success_model.pkl"
)

print("\nA-Level model saved successfully!")
