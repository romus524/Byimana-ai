
from pathlib import Path
import pandas as pd

from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.pipeline import Pipeline

# =====================================
# 1. PROJECT DIRECTORIES
# =====================================

PROJECT_DIR = Path(__file__).resolve().parent.parent.parent

DATA_DIR = PROJECT_DIR / "dataset" / "raw"
OUTPUT_DIR = PROJECT_DIR / "dataset" / "processed"

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


# =====================================
# 2. LOAD DATASETS
# =====================================

o_level = pd.read_csv(DATA_DIR / "o_level_students.csv")
a_level = pd.read_csv(DATA_DIR / "a_level_students.csv")


# =====================================
# 3. SEPARATE FEATURES AND TARGETS
# =====================================

X_o = o_level.drop(
    columns=[
        "recommended_a_level_combination",
        "student_id",
        "academic_year"
    ]
)

y_o = o_level["recommended_a_level_combination"]


X_a = a_level.drop(
    columns=[
        "national_exam_success",
        "student_id",
        "academic_year"
    ]
)

y_a = a_level["national_exam_success"]


# =====================================
# 4. CREATE PREPROCESSING FUNCTION
# =====================================

def create_preprocessor(X):

    numerical_features = X.select_dtypes(
        include=["number"]
    ).columns.tolist()

    categorical_features = X.select_dtypes(
        exclude=["number"]
    ).columns.tolist()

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

    return preprocessor


# =====================================
# 5. CREATE PREPROCESSORS
# =====================================

o_preprocessor = create_preprocessor(X_o)
a_preprocessor = create_preprocessor(X_a)


# =====================================
# 6. FIT AND TRANSFORM DEMONSTRATION
# =====================================

o_processed = o_preprocessor.fit_transform(X_o)
a_processed = a_preprocessor.fit_transform(X_a)

print("O-Level processed shape:", o_processed.shape)
print("A-Level processed shape:", a_processed.shape)

print("\nPreprocessing completed successfully!")
