
from pathlib import Path
import pandas as pd

# =========================================
# 1. LOCATE PROJECT DIRECTORIES
# =========================================

PROJECT_DIR = Path(__file__).resolve().parent.parent.parent

DATA_DIR = PROJECT_DIR / "dataset" / "raw"
OUTPUT_DIR = PROJECT_DIR / "dataset" / "processed"

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


# =========================================
# 2. LOAD DATASETS
# =========================================

o_level = pd.read_csv(DATA_DIR / "o_level_students.csv")
a_level = pd.read_csv(DATA_DIR / "a_level_students.csv")

datasets = {
    "O-LEVEL": o_level,
    "A-LEVEL": a_level
}


# =========================================
# 3. GENERAL DATA EXPLORATION
# =========================================

for name, df in datasets.items():

    print("\n" + "=" * 60)
    print(f"{name} DATASET")
    print("=" * 60)

    # Dataset dimensions
    print("\n1. DATASET SHAPE")
    print(df.shape)

    # First five records
    print("\n2. FIRST FIVE RECORDS")
    print(df.head())

    # Column information
    print("\n3. DATA TYPES")
    print(df.dtypes)

    # Missing values
    print("\n4. MISSING VALUES")
    print(df.isnull().sum())

    # Duplicate student IDs
    print("\n5. DUPLICATE STUDENT IDs")
    print(df["student_id"].duplicated().sum())

    # Numerical statistics
    print("\n6. DESCRIPTIVE STATISTICS")
    print(df.describe())

    # Categorical statistics
    print("\n7. CATEGORICAL FEATURES")
    print(df.describe(include="str"))

    # Save missing-value report
    missing_report = df.isnull().sum().reset_index()
    missing_report.columns = ["column", "missing_values"]

    missing_report.to_csv(
        OUTPUT_DIR / f"{name.lower()}_missing_values.csv",
        index=False
    )

    # Save descriptive statistics
    df.describe().to_csv(
        OUTPUT_DIR / f"{name.lower()}_statistics.csv"
    )


# =========================================
# 4. TARGET DISTRIBUTIONS
# =========================================

print("\n" + "=" * 60)
print("TARGET DISTRIBUTIONS")
print("=" * 60)

print("\nO-Level pathway recommendations:")
print(o_level["recommended_a_level_combination"].value_counts())

print("\nA-Level examination outcomes:")
print(a_level["national_exam_success"].value_counts())

print("\nA-Level success percentages:")
print(
    a_level["national_exam_success"]
    .value_counts(normalize=True)
    .mul(100)
    .round(2)
)


# =========================================
# 5. O-LEVEL SCORE VALIDATION
# =========================================

print("\n" + "=" * 60)
print("O-LEVEL SCORE VALIDATION")
print("=" * 60)

o_level_score_columns = [
    "s1_average",
    "s2_average",
    "s3_average",
    "mathematics_score",
    "english_score",
    "physics_score",
    "chemistry_score",
    "biology_score",
    "geography_score",
    "history_score",
    "computer_science_score",
    "mock_exam_score"
]

for column in o_level_score_columns:

    invalid = (
        (o_level[column] < 0) |
        (o_level[column] > 100)
    ).sum()

    print(f"{column}: {invalid} invalid values")


# =========================================
# 6. ADVANCED A-LEVEL VALIDATION
# =========================================

print("\n" + "=" * 60)
print("ADVANCED A-LEVEL VALIDATION")
print("=" * 60)

# Academic score columns
a_level_score_columns = [
    "s4_average",
    "s5_average",
    "s6_term_average",
    "subject_1_score",
    "subject_2_score",
    "subject_3_score",
    "class_test_average",
    "midterm_exam_score",
    "mock_exam_score"
]

print("\nA-LEVEL SCORE VALIDATION")

for column in a_level_score_columns:

    invalid = (
        (a_level[column] < 0) |
        (a_level[column] > 100)
    ).sum()

    print(f"{column}: {invalid} invalid values")


# =========================================
# 7. ATTENDANCE AND HOMEWORK VALIDATION
# =========================================

print("\nATTENDANCE AND HOMEWORK VALIDATION")

percentage_columns = [
    "attendance_rate",
    "homework_completion_rate"
]

for column in percentage_columns:

    invalid = (
        (a_level[column] < 0) |
        (a_level[column] > 100)
    ).sum()

    print(f"{column}: {invalid} invalid values")


# =========================================
# 8. STUDY ACTIVITY VALIDATION
# =========================================

print("\nSTUDY ACTIVITY VALIDATION")

activity_columns = [
    "study_hours_per_week",
    "past_papers_per_month"
]

for column in activity_columns:

    invalid = (a_level[column] < 0).sum()

    print(f"{column}: {invalid} invalid values")


# =========================================
# 9. AGE AND CLASS DISTRIBUTIONS
# =========================================

print("\nAGE DISTRIBUTION")
print(a_level["age"].describe())

print("\nCLASS DISTRIBUTION")
print(a_level["class_level"].value_counts())

print("\nA-LEVEL COMBINATION DISTRIBUTION")
print(a_level["a_level_combination"].value_counts())


# =========================================
# 10. TARGET LABEL VALIDATION
# =========================================

print("\nTARGET LABEL VALIDATION")

valid_labels = {0, 1}

actual_labels = set(
    a_level["national_exam_success"].unique()
)

invalid_labels = actual_labels - valid_labels

print("Invalid target labels:", invalid_labels)

print("\nSUCCESS LABEL DISTRIBUTION")
print(
    a_level["national_exam_success"]
    .value_counts()
    .sort_index()
)


# =========================================
# 11. A-LEVEL FEATURE CORRELATIONS
# =========================================

print("\n" + "=" * 60)
print("A-LEVEL FEATURE CORRELATIONS")
print("=" * 60)

correlation_columns = (
    a_level_score_columns
    + [
        "attendance_rate",
        "homework_completion_rate",
        "study_hours_per_week",
        "past_papers_per_month",
        "national_exam_success"
    ]
)

correlations = a_level[correlation_columns].corr(
    numeric_only=True
)

print(
    correlations["national_exam_success"]
    .sort_values(ascending=False)
)

# Save correlation report
correlations.to_csv(
    OUTPUT_DIR / "a_level_correlations.csv"
)


# =========================================
# 12. DATA QUALITY SUMMARY
# =========================================

print("\n" + "=" * 60)
print("DATA QUALITY SUMMARY")
print("=" * 60)

for name, df in datasets.items():

    print(f"\n{name}")

    print("Records:", len(df))
    print("Columns:", len(df.columns))
    print("Missing values:", df.isnull().sum().sum())
    print("Duplicate IDs:", df["student_id"].duplicated().sum())


# =========================================
# 13. FINAL SUMMARY
# =========================================

print("\n" + "=" * 60)
print("EXPLORATION COMPLETED")
print("=" * 60)

print(f"O-Level records: {len(o_level)}")
print(f"A-Level records: {len(a_level)}")

print(
    f"Total records: {len(o_level) + len(a_level)}"
)

print(f"\nReports saved in: {OUTPUT_DIR}")

print("\nGenerated reports:")

for file in sorted(OUTPUT_DIR.glob("*.csv")):
    print("-", file.name)

print("\nALL EXPLORATION TASKS COMPLETED!")
