
from pathlib import Path
import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestClassifier

from sklearn.metrics import (
    confusion_matrix,
    classification_report,
    balanced_accuracy_score
)

# =====================================
# 1. DIRECTORIES
# =====================================

PROJECT_DIR = Path(__file__).resolve().parent.parent.parent
DATA_DIR = PROJECT_DIR / "dataset" / "raw"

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
# 3. CREATE THREE DATA SPLITS
# =====================================

X_train_val, X_test, y_train_val, y_test = train_test_split(
    X, y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

X_train, X_val, y_train, y_val = train_test_split(
    X_train_val, y_train_val,
    test_size=0.25,
    random_state=42,
    stratify=y_train_val
)

print("Training records:", len(X_train))
print("Validation records:", len(X_val))
print("Testing records:", len(X_test))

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
# 6. BUILD AND TRAIN MODEL
# =====================================

model = Pipeline([
    ("preprocessor", preprocessor),
    ("classifier", RandomForestClassifier(
        n_estimators=200,
        random_state=42,
        class_weight="balanced"
    ))
])

print("\nTraining model...")

model.fit(X_train, y_train)

# =====================================
# 7. GET VALIDATION PROBABILITIES
# =====================================

probabilities = model.predict_proba(X_val)[:, 1]

# =====================================
# 8. TEST DIFFERENT THRESHOLDS
# =====================================

thresholds = [0.50, 0.55, 0.60, 0.65, 0.70, 0.75, 0.80]

print("\nVALIDATION THRESHOLD COMPARISON")
print("=" * 75)

for threshold in thresholds:

    predictions = (probabilities >= threshold).astype(int)

    matrix = confusion_matrix(
        y_val,
        predictions,
        labels=[0, 1]
    )

    tn, fp, fn, tp = matrix.ravel()

    balanced = balanced_accuracy_score(
        y_val,
        predictions
    )

    print(f"\nThreshold: {threshold:.2f}")
    print("Correct non-success predictions:", tn)
    print("Missed non-success cases:", fn)
    print("Correct success predictions:", tp)
    print("Incorrect non-success predictions:", fp)
    print("Balanced accuracy:", round(balanced, 3))

    print(classification_report(
        y_val,
        predictions,
        labels=[0, 1],
        zero_division=0
    ))

print("\nThreshold investigation completed.")
