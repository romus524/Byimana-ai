
import os
from pathlib import Path
from typing import Any, Optional

import joblib
import pandas as pd

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from backend.auth import router as auth_router


# =====================================
# 1. PROJECT DIRECTORIES
# =====================================

PROJECT_DIR = Path(__file__).resolve().parent.parent
MODEL_DIR = PROJECT_DIR / "models"
DATA_DIR = PROJECT_DIR / "dataset" / "raw"


# =====================================
# 2. LOAD TRAINED MODELS
# =====================================

o_level_model = joblib.load(
    MODEL_DIR / "olevel_v2_core_logistic.pkl"
)

a_level_model = joblib.load(
    MODEL_DIR / "alevel_logistic_regression_candidate.pkl"
)


# =====================================
# 3. LOAD STUDENT DATASETS
# =====================================

O_LEVEL_FILE = DATA_DIR / "o_level_students.csv"
A_LEVEL_FILE = DATA_DIR / "a_level_students.csv"


def load_students(file_path, level):

    if not file_path.exists():
        raise FileNotFoundError(
            f"Student dataset not found: {file_path}"
        )

    df = pd.read_csv(file_path)
    df["education_level"] = level

    return df


o_level_students = load_students(O_LEVEL_FILE, "O-Level")
a_level_students = load_students(A_LEVEL_FILE, "A-Level")

all_students = pd.concat(
    [o_level_students, a_level_students],
    ignore_index=True
).fillna("")


# =====================================
# 4. CREATE FASTAPI APPLICATION
# =====================================

app = FastAPI(
    title="Byimana Student Success API",
    description="Student management, analytics and machine learning prediction API",
    version="1.3.1"
)

app.include_router(auth_router)


# =====================================
# 5. CONFIGURE CORS
# =====================================

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
]
allowed_origins.extend(
    origin.strip()
    for origin in os.getenv("CORS_ALLOWED_ORIGINS", "").split(",")
    if origin.strip()
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =====================================
# 6. REQUEST SCHEMA
# =====================================

class StudentRequest(BaseModel):
    student: dict[str, Any]


# =====================================
# 7. PREPARE STUDENT DATA
# =====================================

def prepare_student_data(student, model):

    expected_columns = list(model.feature_names_in_)

    missing_columns = [
        column for column in expected_columns
        if column not in student
    ]

    if missing_columns:
        raise HTTPException(
            status_code=422,
            detail={
                "message": "Missing student information",
                "missing_columns": missing_columns
            }
        )

    student_df = pd.DataFrame(
        [[student[column] for column in expected_columns]],
        columns=expected_columns
    )

    return student_df


# =====================================
# 8. SHARED ANALYTICS HELPERS
# =====================================

def calculate_average(df, column):

    values = pd.to_numeric(
        df[column],
        errors="coerce"
    ).dropna()

    if values.empty:
        return None

    return round(float(values.mean()), 2)


def calculate_subject_averages(df, columns):

    results = []

    for column in columns:

        results.append({
            "subject": column.replace(
                "_score", ""
            ).replace("_", " ").title(),

            "average_score": calculate_average(
                df,
                column
            )
        })

    return results


def calculate_performance_bands(df, score_column):

    scores = pd.to_numeric(
        df[score_column],
        errors="coerce"
    ).dropna()

    return {
        "below_40": int((scores < 40).sum()),

        "40_to_49": int(
            ((scores >= 40) & (scores < 50)).sum()
        ),

        "50_to_59": int(
            ((scores >= 50) & (scores < 60)).sum()
        ),

        "60_to_69": int(
            ((scores >= 60) & (scores < 70)).sum()
        ),

        "70_to_79": int(
            ((scores >= 70) & (scores < 80)).sum()
        ),

        "80_and_above": int(
            (scores >= 80).sum()
        )
    }


# =====================================
# 9. HEALTH CHECK
# =====================================

@app.get("/")
def home():

    return {
        "message": "Byimana Student Success API is running",
        "status": "online"
    }


@app.get("/health")
def health():

    return {
        "status": "healthy",
        "olevel_model_loaded": True,
        "alevel_model_loaded": True,
        "student_records_loaded": len(all_students)
    }


# =====================================
# 10. DASHBOARD ANALYTICS
# =====================================

@app.get("/analytics/dashboard")
def get_dashboard_analytics():

    total_students = len(all_students)

    olevel_count = len(o_level_students)
    alevel_count = len(a_level_students)

    attendance = pd.to_numeric(
        all_students["attendance_rate"],
        errors="coerce"
    )

    average_attendance = (
        round(float(attendance.mean()), 2)
        if attendance.notna().any()
        else None
    )

    olevel_average = calculate_average(
        o_level_students,
        "mock_exam_score"
    )

    alevel_average = calculate_average(
        a_level_students,
        "mock_exam_score"
    )

    class_distribution = (
        all_students.groupby(
            ["education_level", "class_level"]
        )
        .size()
        .reset_index(name="student_count")
        .to_dict(orient="records")
    )

    gender_distribution = (
        all_students["gender"]
        .value_counts()
        .to_dict()
    )

    exam_results = pd.to_numeric(
        a_level_students["national_exam_success"],
        errors="coerce"
    )

    valid_exam_results = exam_results.dropna()

    successful_students = int(
        (valid_exam_results == 1).sum()
    )

    unsuccessful_students = int(
        (valid_exam_results == 0).sum()
    )

    exam_success_rate = (
        round(
            successful_students / len(valid_exam_results) * 100,
            2
        )
        if len(valid_exam_results) > 0
        else None
    )

    return {
        "total_students": total_students,
        "olevel_students": olevel_count,
        "alevel_students": alevel_count,
        "average_attendance": average_attendance,
        "olevel_average_mock_score": olevel_average,
        "alevel_average_mock_score": alevel_average,
        "class_distribution": class_distribution,
        "gender_distribution": gender_distribution,

        "alevel_exam_results": {
            "successful": successful_students,
            "unsuccessful": unsuccessful_students,
            "success_rate": exam_success_rate
        },

        "notice": "All statistics describe synthetic demonstration data."
    }


# =====================================
# 11. ACADEMIC PERFORMANCE ANALYTICS
# =====================================

@app.get("/analytics/academic-performance")
def get_academic_performance():

    olevel_subject_columns = [
        "mathematics_score",
        "english_score",
        "physics_score",
        "chemistry_score",
        "biology_score",
        "geography_score",
        "history_score",
        "computer_science_score"
    ]

    alevel_subject_columns = [
        "subject_1_score",
        "subject_2_score",
        "subject_3_score"
    ]

    class_performance = []

    for level, df in [
        ("O-Level", o_level_students),
        ("A-Level", a_level_students)
    ]:

        grouped = df.groupby("class_level")

        for class_name, group in grouped:

            class_performance.append({
                "education_level": level,
                "class_level": class_name,
                "student_count": int(len(group)),

                "average_mock_score": calculate_average(
                    group,
                    "mock_exam_score"
                ),

                "average_attendance": calculate_average(
                    group,
                    "attendance_rate"
                ),

                "average_homework_completion": calculate_average(
                    group,
                    "homework_completion_rate"
                )
            })

    combined_scores = pd.concat(
        [
            o_level_students[["mock_exam_score"]],
            a_level_students[["mock_exam_score"]]
        ],
        ignore_index=True
    )

    return {
        "overview": {
            "olevel_average": calculate_average(
                o_level_students,
                "mock_exam_score"
            ),

            "alevel_average": calculate_average(
                a_level_students,
                "mock_exam_score"
            ),

            "overall_average": calculate_average(
                combined_scores,
                "mock_exam_score"
            ),

            "olevel_students": int(len(o_level_students)),
            "alevel_students": int(len(a_level_students))
        },

        "subject_performance": {
            "olevel": calculate_subject_averages(
                o_level_students,
                olevel_subject_columns
            ),

            "alevel": calculate_subject_averages(
                a_level_students,
                alevel_subject_columns
            )
        },

        "class_performance": class_performance,

        "performance_distribution": {
            "olevel": calculate_performance_bands(
                o_level_students,
                "mock_exam_score"
            ),

            "alevel": calculate_performance_bands(
                a_level_students,
                "mock_exam_score"
            )
        },

        "learning_indicators": {
            "olevel": {
                "average_attendance": calculate_average(
                    o_level_students,
                    "attendance_rate"
                ),

                "average_homework_completion": calculate_average(
                    o_level_students,
                    "homework_completion_rate"
                ),

                "average_study_hours": calculate_average(
                    o_level_students,
                    "study_hours_per_week"
                )
            },

            "alevel": {
                "average_attendance": calculate_average(
                    a_level_students,
                    "attendance_rate"
                ),

                "average_homework_completion": calculate_average(
                    a_level_students,
                    "homework_completion_rate"
                ),

                "average_study_hours": calculate_average(
                    a_level_students,
                    "study_hours_per_week"
                )
            }
        },

        "notice": (
            "All statistics describe synthetic demonstration data. "
            "A-Level subject names are not available in the dataset."
        )
    }


# =====================================
# 12. STUDENT MANAGEMENT API
# =====================================

@app.get("/students")
def get_students(
    search: Optional[str] = Query(default=None),
    education_level: Optional[str] = Query(default=None),
    class_level: Optional[str] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100)
):

    df = all_students.copy()

    if search:
        search = search.strip().lower()

        df = df[
            df["student_id"]
            .astype(str)
            .str.lower()
            .str.contains(search, na=False)
        ]

    if education_level:
        df = df[
            df["education_level"].str.lower()
            == education_level.lower()
        ]

    if class_level:
        df = df[
            df["class_level"].astype(str).str.lower()
            == class_level.lower()
        ]

    total_records = len(df)

    start = (page - 1) * page_size
    end = start + page_size

    paginated_df = df.iloc[start:end]

    records = paginated_df.to_dict(orient="records")

    return {
        "total_records": total_records,
        "page": page,
        "page_size": page_size,

        "total_pages": (
            (total_records + page_size - 1) // page_size
        ),

        "students": records,
        "notice": "Synthetic demonstration student data."
    }


# =====================================
# 13. INDIVIDUAL STUDENT PROFILE
# =====================================

@app.get("/students/{student_id}")
def get_student(student_id: str):

    result = all_students[
        all_students["student_id"].astype(str).str.upper()
        == student_id.upper()
    ]

    if result.empty:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    return {
        "student": result.iloc[0].to_dict(),
        "notice": "Synthetic demonstration student data."
    }


# =====================================
# 14. O-LEVEL PREDICTION
# =====================================

@app.post("/predict/olevel")
def predict_olevel(request: StudentRequest):

    student_df = prepare_student_data(
        request.student,
        o_level_model
    )

    prediction = o_level_model.predict(student_df)[0]

    probabilities = o_level_model.predict_proba(
        student_df
    )[0]

    classes = o_level_model.classes_

    probability_results = {
        str(label): round(float(probability), 4)
        for label, probability in zip(classes, probabilities)
    }

    return {
        "model": "O-Level Recommendation",
        "predicted_combination": str(prediction),
        "class_probabilities": probability_results,
        "notice": "Experimental prediction based on synthetic training data."
    }


# =====================================
# 15. A-LEVEL PREDICTION
# =====================================

@app.post("/predict/alevel")
def predict_alevel(request: StudentRequest):

    student_df = prepare_student_data(
        request.student,
        a_level_model
    )

    prediction = int(
        a_level_model.predict(student_df)[0]
    )

    probabilities = a_level_model.predict_proba(
        student_df
    )[0]

    classes = a_level_model.classes_

    probability_results = {
        str(label): round(float(probability), 4)
        for label, probability in zip(classes, probabilities)
    }

    return {
        "model": "A-Level Exam Success",
        "predicted_class": prediction,
        "class_probabilities": probability_results,
        "notice": "Experimental prediction based on synthetic training data."
    }

