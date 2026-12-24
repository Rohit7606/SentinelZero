"""Hold out a separate draw. Counts describe generated groups, not accuracy."""
from server import generate_mock_data, model


def evaluate():
    scores = model.decision_function(generate_mock_data(seed=2026))
    groups = {"reference": scores[:1000], "rapid paste": scores[1000:1050],
              "slow corrections": scores[1050:]}
    return {name: (int((sample < 0).sum()), len(sample)) for name, sample in groups.items()}


if __name__ == "__main__":
    for group, (outliers, size) in evaluate().items():
        print(f"{group}: {outliers}/{size} synthetic rows flagged")
