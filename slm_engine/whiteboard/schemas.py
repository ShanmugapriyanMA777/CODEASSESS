"""
Strict Pydantic v2 schemas for CodeAssess Whiteboard Lesson Plans, Scene Templates,
Video Jobs, Transcripts, Progress, Mastery, Feedback, and Doubt Clarification.
"""

from __future__ import annotations

from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field, field_validator, model_validator

SubjectCategory = Literal[
    "quantitative_aptitude",
    "logical_reasoning",
    "verbal_ability",
    "data_interpretation",
    "programming",
    "general",
]

VisualKind = Literal[
    "title",
    "concept",
    "equation",
    "calculation",
    "diagram",
    "graph",
    "code",
    "data_structure",
    "verbal",
    "practice",
    "recap",
]

SceneTemplate = Literal[
    "title_intro",
    "concept_card",
    "math_formula",
    "math_calculation",
    "math_derivation",
    "fraction_ratio",
    "equation_graph",
    "geometry_diagram",
    "logic_pattern",
    "venn_diagram",
    "seating_puzzle",
    "direction_map",
    "code_execution",
    "data_structure_viz",
    "sorting_searching",
    "algorithm_viz",
    "flowchart",
    "comparison_table",
    "verbal_grammar",
    "practice_prompt",
    "recap_summary",
]

RenderEngineMode = Literal["auto", "fast_hd", "manim"]


class VideoJobRequest(BaseModel):
    topic_id: str = Field(min_length=1, max_length=160)
    topic: str = Field(min_length=2, max_length=1200)
    category: SubjectCategory = "quantitative_aptitude"
    level: Literal["beginner", "intermediate", "advanced"] = "beginner"
    language: Literal["English"] = "English"
    mode: Literal["standard", "personalized"] = "standard"
    render_engine: RenderEngineMode = "auto"
    student_context: Optional[str] = Field(default=None, max_length=3000)
    question: Optional[str] = Field(default=None, max_length=4000)
    answer_markdown: Optional[str] = Field(default=None, max_length=16000)

    @field_validator("topic", "topic_id")
    @classmethod
    def clean_str(cls, v: str) -> str:
        return " ".join(v.split())


class VisualInstruction(BaseModel):
    layout: SceneTemplate = "concept_card"
    highlight_color: str = "blue"
    progressive_reveal: bool = True
    elements: List[str] = Field(default_factory=list, max_length=12)
    diagram_spec: Dict[str, Any] = Field(default_factory=dict)


class LessonExampleItem(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    problem: str = Field(min_length=2, max_length=1000)
    solution: str = Field(min_length=2, max_length=2000)
    verified: bool = False


class CodeExampleItem(BaseModel):
    language: str = "python"
    title: str = Field(min_length=1, max_length=200)
    code: str = Field(min_length=2, max_length=4000)
    expected_output: str = ""
    complexity: str = ""


class LessonStep(BaseModel):
    heading: str = Field(min_length=1, max_length=180)
    narration: str = Field(min_length=5, max_length=2200)
    visual_text: str = Field(min_length=1, max_length=900)
    visual_kind: VisualKind = "concept"
    scene_template: SceneTemplate = "concept_card"
    highlight_terms: List[str] = Field(default_factory=list, max_length=8)
    scene_data: Dict[str, Any] = Field(default_factory=dict)
    visual_instructions: Optional[VisualInstruction] = None
    formulas: List[str] = Field(default_factory=list, max_length=8)
    code_snippet: Optional[str] = None
    duration_hint: int = Field(default=15, ge=4, le=120)

    @model_validator(mode="after")
    def ensure_visual_instructions(self) -> "LessonStep":
        if self.visual_instructions is None:
            lines = [ln.strip() for ln in (self.visual_text or "").splitlines() if ln.strip()][:8]
            self.visual_instructions = VisualInstruction(
                layout=self.scene_template,
                elements=lines,
                diagram_spec=dict(self.scene_data or {}),
            )
        return self


class PracticeQuestionItem(BaseModel):
    question: str = Field(min_length=5, max_length=800)
    options: List[str] = Field(min_length=2, max_length=5)
    correct_answer: str = Field(min_length=1, max_length=300)
    explanation: str = Field(min_length=5, max_length=800)


class LessonPlan(BaseModel):
    topic: str = Field(min_length=2, max_length=1200)
    category: SubjectCategory = "quantitative_aptitude"
    level: Literal["beginner", "intermediate", "advanced"] = "beginner"
    language: Literal["English"] = "English"
    title: str = Field(min_length=2, max_length=240)
    introduction: str = ""
    prerequisites: List[str] = Field(default_factory=list, max_length=6)
    learning_objectives: List[str] = Field(min_length=1, max_length=8)
    common_misconceptions: List[str] = Field(default_factory=list, max_length=6)
    examples: List[LessonExampleItem] = Field(default_factory=list, max_length=6)
    mathematical_formulas: List[str] = Field(default_factory=list, max_length=10)
    code_examples: List[CodeExampleItem] = Field(default_factory=list, max_length=5)
    practice_questions: List[PracticeQuestionItem] = Field(default_factory=list, max_length=5)
    revision_summary: List[str] = Field(default_factory=list, max_length=8)
    summary: str = ""
    render_engine: RenderEngineMode = "auto"
    sources: List[str] = Field(default_factory=list)
    steps: List[LessonStep] = Field(min_length=3, max_length=18)

    @field_validator("steps")
    @classmethod
    def validate_steps_len(cls, steps: List[LessonStep]) -> List[LessonStep]:
        if len(steps) < 3:
            raise ValueError("A lesson plan must contain at least 3 instructional steps.")
        return steps

    @model_validator(mode="after")
    def normalize_week6_fields(self) -> "LessonPlan":
        if not self.introduction and self.steps:
            self.introduction = self.steps[0].narration[:500]
        if not self.mathematical_formulas:
            derived_f: List[str] = []
            for st in self.steps:
                for f in st.formulas:
                    if f and f not in derived_f:
                        derived_f.append(f)
                if st.visual_kind in {"equation", "calculation"}:
                    for ln in (st.visual_text or "").splitlines():
                        if "=" in ln and ln.strip() not in derived_f:
                            derived_f.append(ln.strip()[:180])
            self.mathematical_formulas = derived_f[:8]
        if not self.code_examples:
            for st in self.steps:
                if st.code_snippet or st.visual_kind == "code":
                    self.code_examples.append(
                        CodeExampleItem(
                            language="python",
                            title=st.heading[:120],
                            code=(st.code_snippet or st.visual_text)[:2000],
                        )
                    )
                    if len(self.code_examples) >= 3:
                        break
        if not self.examples:
            for st in self.steps:
                if st.visual_kind in {"calculation", "code", "data_structure"} or "example" in st.heading.lower():
                    self.examples.append(
                        LessonExampleItem(
                            title=st.heading[:120],
                            problem=self.topic[:300],
                            solution=st.visual_text[:1000],
                            verified=bool(st.scene_data.get("deterministic_verified") or st.scene_data.get("verified_answer")),
                        )
                    )
                    if len(self.examples) >= 4:
                        break
        if not self.revision_summary and self.steps:
            self.revision_summary = [self.steps[-1].visual_text[:220]]
        if not self.summary:
            self.summary = "; ".join(self.revision_summary[:4]) or (self.steps[-1].narration[:400] if self.steps else self.title)
        return self


class VideoFeedbackRequest(BaseModel):
    lesson_id: str = Field(min_length=1)
    rating: int = Field(ge=1, le=5)
    clarity_ok: bool = True
    comment: Optional[str] = Field(default=None, max_length=1000)


class VideoProgressRequest(BaseModel):
    topic_id: str = Field(min_length=1, max_length=120)
    watched_seconds: float = Field(ge=0.0)
    duration_seconds: float = Field(ge=0.0)
    last_position_sec: float = Field(ge=0.0, default=0.0)
    completed_chapters: List[int] = Field(default_factory=list)
    is_completed: bool = False
    assessment_score: Optional[float] = Field(default=None, ge=0.0, le=100.0)
    practice_correct: Optional[bool] = None


class VideoAskAiRequest(BaseModel):
    question: str = Field(min_length=2, max_length=2000)
    timestamp_sec: float = Field(ge=0.0, default=0.0)


class AdminTopicCreateRequest(BaseModel):
    topic_id: str = Field(min_length=2, max_length=120)
    topic: str = Field(min_length=2, max_length=140)
    category: SubjectCategory
    level: Literal["beginner", "intermediate", "advanced"] = "beginner"
    content: str = Field(min_length=15, max_length=30000)
    prerequisites: List[str] = Field(default_factory=list)
    source: str = "CodeAssess Admin Curated"


class AdminReviewRequest(BaseModel):
    action: Literal["approve", "reject", "publish"] = "approve"
    notes: Optional[str] = Field(default=None, max_length=1000)
