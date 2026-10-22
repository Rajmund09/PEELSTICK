"""
Peel 3-Axis Taxonomy (Python definition for ML pipelines and evaluation)
Single source of truth matching docs/04-information-architecture.md
"""

from enum import Enum
from typing import Dict, List, Optional, Tuple

SUBJECT_CONFIDENCE_THRESHOLD = 0.55
VIBE_CONFIDENCE_THRESHOLD = 0.45


class SubjectClass(str, Enum):
    PERSON = "person"
    ANIMAL = "animal"
    OBJECT = "object"
    TEXT = "text"
    SCENE = "scene"
    OTHER = "other"
    UNSORTED = "unsorted"


SUBJECT_HIERARCHY: Dict[SubjectClass, List[str]] = {
    SubjectClass.PERSON: [
        "face-closeup",
        "half-body",
        "full-body",
        "group",
        "hand-gesture",
        "body-part-other",
    ],
    SubjectClass.ANIMAL: [
        "dog",
        "cat",
        "bird",
        "farm",
        "wild",
        "aquatic",
        "insect",
        "animal-other",
    ],
    SubjectClass.OBJECT: [
        "food-drink",
        "vehicle",
        "plant",
        "clothing-accessory",
        "electronics",
        "household",
        "toy-figure",
        "sports-equipment",
        "document-signage",
        "object-other",
    ],
    SubjectClass.TEXT: [
        "text-sign",
        "text-screenshot",
        "text-handwriting",
        "text-other",
    ],
    SubjectClass.SCENE: [
        "landscape",
        "indoor",
        "urban",
        "scene-other",
    ],
    SubjectClass.OTHER: [
        "abstract",
        "artistic",
        "unclassified",
    ],
    SubjectClass.UNSORTED: [
        "unsorted",
    ],
}


class Vibe(str, Enum):
    HAPPY = "happy"
    LAUGHING = "laughing"
    SAD = "sad"
    ANGRY = "angry"
    SHOCKED = "shocked"
    CONFUSED = "confused"
    SMUG = "smug"
    CUTE = "cute"
    COOL = "cool"
    CHAOTIC = "chaotic"
    NEUTRAL = "neutral"


class Intent(str, Enum):
    REACTION = "reaction"
    GREETING = "greeting"
    AGREEMENT = "agreement"
    REFUSAL = "refusal"
    CELEBRATION = "celebration"
    TEASING = "teasing"
    LOVE_AFFECTION = "love-affection"
    ANNOUNCEMENT = "announcement"
    DECORATION = "decoration"


def resolve_subject_classification(
    predicted_class: SubjectClass,
    predicted_subtype: str,
    confidence: float,
) -> Tuple[SubjectClass, str]:
    """
    Applies the rule from file 08:
    Confidence < 0.55 -> filed under 'unsorted', never guessed.
    """
    if confidence < SUBJECT_CONFIDENCE_THRESHOLD:
        return SubjectClass.UNSORTED, "unsorted"
    return predicted_class, predicted_subtype
