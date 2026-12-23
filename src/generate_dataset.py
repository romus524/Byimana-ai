
from pathlib import Path

import numpy as np
import pandas as pd


# ============================================================
# PROJECT CONFIGURATION
# ============================================================

PROJECT_DIR = Path(__file__).resolve().parent.parent
RAW_DATA_DIR = PROJECT_DIR / "dataset" / "raw"

RANDOM_SEED = 20261223
NUM_STUDENTS = 500

rng = np.random.default_rng(RANDOM_SEED)


# ============================================================
# HELPER FUNCTIONS
# ============================================================

def clipped_normal(mean, std, size):
    """Generate values between 0 and 100."""
    values = rng.normal(mean, std, size)
    return np.clip(values, 0, 100).round(1)


def choose_category(probabilities):
    """Select a category using supplied probabilities."""
    categories = list(probabilities.keys())
    weights = list(probabilities.values())

    return rng.choice(categories, p=weights)


# ============================================================
# O-LEVEL DATA GENERATION
# ============================================================

def generate_olevel_dataset(n=NUM_STUDENTS):

    print("\nGenerating O-Level synthetic dataset...")

    # --------------------------------------------------------
    # 1. Student characteristics
    # --------------------------------------------------------

    student_ids = [
        f"BYI-O-{i:04d}" for i in range(1, n + 1)
    ]

    age = rng.choice(
        [14, 15, 16, 17, 18],
        size=n,
        p=[0.03, 0.20, 0.48, 0.24, 0.05]
    )

    gender = rng.choice(
        ["Female", "Male"],
        size=n
    )

    # --------------------------------------------------------
    # 2. Academic performance
    # --------------------------------------------------------

    academic_ability = rng.normal(0, 1, n)

    mathematics = clipped_normal(
        65 + academic_ability * 10, 12, n
    )

    physics = clipped_normal(
        63 + academic_ability * 9, 13, n
    )

    chemistry = clipped_normal(
        65 + academic_ability * 8, 12, n
    )

    biology = clipped_normal(
        66 + academic_ability * 8, 12, n
    )

    geography = clipped_normal(
        64 + academic_ability * 8, 13, n
    )

    computer_science = clipped_normal(
        66 + academic_ability * 9, 12, n
    )

    english = clipped_normal(
        65 + academic_ability * 8, 12, n
    )

    history = clipped_normal(
        64 + academic_ability * 7, 13, n
    )

    # --------------------------------------------------------
    # 3. Historical academic averages
    # --------------------------------------------------------

    s1_average = clipped_normal(
        62 + academic_ability * 8, 12, n
    )

    s2_average = clipped_normal(
        64 + academic_ability * 8, 12, n
    )

    s3_average = clipped_normal(
        66 + academic_ability * 8, 11, n
    )

    mock_exam_score = clipped_normal(
        0.25 * mathematics
        + 0.20 * english
        + 0.55 * s3_average,
        7,
        n
    )

    # --------------------------------------------------------
    # 4. Learning environment
    # --------------------------------------------------------

    attendance_rate = clipped_normal(88, 9, n)

    homework_completion_rate = clipped_normal(
        75 + academic_ability * 6, 13, n
    )

    study_hours = np.clip(
        rng.normal(12 + academic_ability * 2, 4, n),
        1,
        35
    ).round(1)

    resources = rng.choice(
        ["Low", "Medium", "High"],
        n,
        p=[0.20, 0.50, 0.30]
    )

    teacher_support = rng.choice(
        ["Low", "Medium", "High"],
        n,
        p=[0.15, 0.50, 0.35]
    )

    parent_support = rng.choice(
        ["Low", "Medium", "High"],
        n,
        p=[0.20, 0.45, 0.35]
    )

    # --------------------------------------------------------
    # 5. Career interests
    # --------------------------------------------------------

    career_categories = [
        "Engineering",
        "Medicine and Health",
        "Environment and Geography",
        "Computing and Technology",
        "Business and Economics",
        "Humanities"
    ]

    career_interest = rng.choice(
        career_categories,
        n,
        p=[0.20, 0.20, 0.12, 0.18, 0.15, 0.15]
    )

    # --------------------------------------------------------
    # 6. Pathway suitability scores
    # --------------------------------------------------------

    score_noise = rng.normal(0, 5, (n, 5))

    # Demonstration combinations only.
    # These are not confirmed official school offerings.

    suitability = {
        "PCM": (
            0.45 * mathematics
            + 0.35 * physics
            + 0.20 * computer_science
        ),

        "PCB": (
            0.40 * biology
            + 0.40 * chemistry
            + 0.20 * mathematics
        ),

        "MPG": (
            0.40 * mathematics
            + 0.35 * geography
            + 0.25 * physics
        ),

        "MPC": (
            0.40 * mathematics
            + 0.35 * physics
            + 0.25 * computer_science
        ),

        "MCB": (
            0.40 * mathematics
            + 0.35 * chemistry
            + 0.25 * biology
        )
    }

    career_bonus = {
        "Engineering": {
            "PCM": 12,
            "MPC": 7
        },

        "Medicine and Health": {
            "PCB": 15,
            "MCB": 7
        },

        "Environment and Geography": {
            "MPG": 15
        },

        "Computing and Technology": {
            "MPC": 12,
            "PCM": 8
        },

        "Business and Economics": {
            "MCB": 5,
            "MPG": 3
        },

        "Humanities": {
            "MPG": 4,
            "MCB": 4
        }
    }

    combinations = list(suitability.keys())

    recommendations = []

    for i in range(n):

        scores = []

        for j, combination in enumerate(combinations):

            value = suitability[combination][i]

            value += career_bonus.get(
                career_interest[i], {}
            ).get(combination, 0)

            value += score_noise[i, j]

            scores.append(value)

        recommendations.append(
            combinations[int(np.argmax(scores))]
        )

    # --------------------------------------------------------
    # 7. Construct dataset
    # --------------------------------------------------------

    df = pd.DataFrame({
        "student_id": student_ids,
        "academic_year": 2026,
        "class_level": "S3",
        "age": age,
        "gender": gender,
        "s1_average": s1_average,
        "s2_average": s2_average,
        "s3_average": s3_average,
        "mathematics_score": mathematics,
        "english_score": english,
        "physics_score": physics,
        "chemistry_score": chemistry,
        "biology_score": biology,
        "geography_score": geography,
        "history_score": history,
        "computer_science_score": computer_science,
        "mock_exam_score": mock_exam_score,
        "attendance_rate": attendance_rate,
        "homework_completion_rate": homework_completion_rate,
        "study_hours_per_week": study_hours,
        "learning_resources_access": resources,
        "teacher_support": teacher_support,
        "parent_support": parent_support,
        "career_interest": career_interest,
        "recommended_a_level_combination": recommendations
    })

    return df


# ============================================================
# MAIN EXECUTION
# ============================================================

if __name__ == "__main__":

    RAW_DATA_DIR.mkdir(parents=True, exist_ok=True)

    olevel_df = generate_olevel_dataset()

    output_path = (
        RAW_DATA_DIR / "o_level_students_v2.csv"
    )

    olevel_df.to_csv(output_path, index=False)

    print("\nO-Level dataset generated successfully.")
    print("Records:", len(olevel_df))
    print("Output:", output_path)

    print("\nRECOMMENDATION DISTRIBUTION:")
    print(
        olevel_df[
            "recommended_a_level_combination"
        ].value_counts()
    )

    print("\nCAREER INTEREST DISTRIBUTION:")
    print(olevel_df["career_interest"].value_counts())
