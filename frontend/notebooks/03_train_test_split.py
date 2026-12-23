
from pathlib import Path
import pandas as pd

from sklearn.model_selection import train_test_split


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
    columns=["recommended_a_level_combination",
             "student_id",
             "academic_year"]
)

y_o = o_level["recommended_a_level_combination"]


X_a = a_level.drop(
    columns=["national_exam_success",
             "student_id",
             "academic_year"]
)

y_a = a_level["national_exam_success"]


# =====================================
# 4. SPLIT O-LEVEL DATA
# =====================================

X_o_train, X_o_test, y_o_train, y_o_test = train_test_split(
    X_o,
    y_o,
    test_size=0.20,
    random_state=42,
    stratify=y_o
)


# =====================================
# 5. SPLIT A-LEVEL DATA
# =====================================

X_a_train, X_a_test, y_a_train, y_a_test = train_test_split(
    X_a,
    y_a,
    test_size=0.20,
    random_state=42,
    stratify=y_a
)


# =====================================
# 6. DISPLAY SPLIT RESULTS
# =====================================

print("=" * 60)
print("O-LEVEL TRAIN/TEST SPLIT")
print("=" * 60)

print("Training features:", X_o_train.shape)
print("Testing features:", X_o_test.shape)

print("\nTraining target distribution:")
print(y_o_train.value_counts())

print("\nTesting target distribution:")
print(y_o_test.value_counts())


print("\n" + "=" * 60)
print("A-LEVEL TRAIN/TEST SPLIT")
print("=" * 60)

print("Training features:", X_a_train.shape)
print("Testing features:", X_a_test.shape)

print("\nTraining target distribution:")
print(y_a_train.value_counts())

print("\nTesting target distribution:")
print(y_a_test.value_counts())


# =====================================
# 7. SAVE SPLIT DATASETS
# =====================================

splits = {
    "o_level_X_train": X_o_train,
    "o_level_X_test": X_o_test,
    "o_level_y_train": y_o_train,
    "o_level_y_test": y_o_test,

    "a_level_X_train": X_a_train,
    "a_level_X_test": X_a_test,
    "a_level_y_train": y_a_train,
    "a_level_y_test": y_a_test
}

for filename, dataframe in splits.items():

    dataframe.to_csv(
        OUTPUT_DIR / f"{filename}.csv",
        index=False
    )


# =====================================
# 8. FINAL SUMMARY
# =====================================

print("\n" + "=" * 60)
print("TRAIN/TEST SPLITTING COMPLETED")
print("=" * 60)

print("O-Level training records:", len(X_o_train))
print("O-Level testing records:", len(X_o_test))

print("A-Level training records:", len(X_a_train))
print("A-Level testing records:", len(X_a_test))

print("\nAll split files saved successfully!")
