
from pathlib import Path
import pandas as pd

from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer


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

X_o_level = o_level.drop(
    columns=[
        "recommended_a_level_combination",
        "student_id",
        "academic_year"
    ]
)

y_o_level = o_level["recommended_a_level_combination"]


X_a_level = a_level.drop(
    columns=[
        "national_exam_success",
        "student_id",
        "academic_year"
    ]
)

y_a_level = a_level["national_exam_success"]


# =====================================
# 4. IDENTIFY COLUMN TYPES
# =====================================

o_level_categorical = X_o_level.select_dtypes(
    include=["object", "str"]
).columns.tolist()

o_level_numerical = X_o_level.select_dtypes(
    include=["number"]
).columns.tolist()


a_level_categorical = X_a_level.select_dtypes(
    include=["object", "str"]
).columns.tolist()

a_level_numerical = X_a_level.select_dtypes(
    include=["number"]
).columns.tolist()


# =====================================
# 5. CREATE PREPROCESSING PIPELINES
# =====================================

numerical_pipeline = Pipeline(
    steps=[
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler())
    ]
)

categorical_pipeline = Pipeline(
    steps=[
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("encoder", OneHotEncoder(handle_unknown="ignore"))
    ]
)


# =====================================
# 6. CREATE COLUMN TRANSFORMERS
# =====================================

o_level_preprocessor = ColumnTransformer(
    transformers=[
        ("numerical", numerical_pipeline, o_level_numerical),
        ("categorical", categorical_pipeline, o_level_categorical)
    ]
)

a_level_preprocessor = ColumnTransformer(
    transformers=[
        ("numerical", numerical_pipeline, a_level_numerical),
        ("categorical", categorical_pipeline, a_level_categorical)
    ]
)


# =====================================
# 7. TRANSFORM THE DATA
# =====================================

X_o_level_processed = o_level_preprocessor.fit_transform(X_o_level)

X_a_level_processed = a_level_preprocessor.fit_transform(X_a_level)


# =====================================
# 8. CONVERT RESULTS INTO DATAFRAMES
# =====================================

o_level_feature_names = o_level_preprocessor.get_feature_names_out()

a_level_feature_names = a_level_preprocessor.get_feature_names_out()


def convert_to_dataframe(matrix, feature_names):

    if hasattr(matrix, "toarray"):
        matrix = matrix.toarray()

    return pd.DataFrame(
        matrix,
        columns=feature_names
    )


X_o_level_processed = convert_to_dataframe(
    X_o_level_processed,
    o_level_feature_names
)

X_a_level_processed = convert_to_dataframe(
    X_a_level_processed,
    a_level_feature_names
)


# =====================================
# 9. SAVE PROCESSED FEATURES
# =====================================

X_o_level_processed.to_csv(
    OUTPUT_DIR / "o_level_features_processed.csv",
    index=False
)

X_a_level_processed.to_csv(
    OUTPUT_DIR / "a_level_features_processed.csv",
    index=False
)


# =====================================
# 10. SAVE TARGETS
# =====================================

y_o_level.to_csv(
    OUTPUT_DIR / "o_level_targets.csv",
    index=False
)

y_a_level.to_csv(
    OUTPUT_DIR / "a_level_targets.csv",
    index=False
)


# =====================================
# 11. DISPLAY RESULTS
# =====================================

print("=" * 60)
print("PREPROCESSING COMPLETED")
print("=" * 60)

print("\nO-LEVEL")
print("Original features:", X_o_level.shape)
print("Processed features:", X_o_level_processed.shape)

print("\nA-LEVEL")
print("Original features:", X_a_level.shape)
print("Processed features:", X_a_level_processed.shape)

print("\nSaved files:")

for file in sorted(OUTPUT_DIR.glob("*_processed.csv")):
    print(file.name)

print("\nAll preprocessing tasks completed!")
