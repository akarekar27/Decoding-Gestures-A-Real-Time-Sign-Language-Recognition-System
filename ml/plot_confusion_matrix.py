import matplotlib.pyplot as plt
import seaborn as sns
import pandas as pd
import numpy as np

# Confusion matrix values (your output)
cm = np.array([
[180,0,0,0,0,0,0,0,0,0,0,0],
[0,19,0,0,0,0,0,0,0,0,1,10],
[0,0,26,0,0,0,0,0,0,0,0,0],
[0,1,0,11,1,0,0,17,0,0,0,0],
[0,0,0,0,30,0,0,0,0,0,0,0],
[0,0,0,0,0,30,0,0,0,0,0,0],
[0,0,0,0,0,0,4,0,0,0,1,0],
[0,0,0,15,0,0,0,15,0,0,0,0],
[0,0,0,0,1,0,0,0,27,0,0,0],
[0,0,0,0,0,0,0,0,0,13,0,0],
[0,0,0,0,0,0,0,0,0,0,56,0],
[0,16,0,0,0,0,0,0,0,0,0,14]
])

labels = [
"Victory","Call Me","Fist","Hello","I Love You",
"OK Sign","Open Palm","Point Up","Thumbs Down","Thumbs Up","Yes"
]

plt.figure(figsize=(12,10))

sns.heatmap(cm,
            annot=True,
            fmt="d",
            cmap="Blues",
            xticklabels=labels,
            yticklabels=labels)

plt.xlabel("Predicted Label")
plt.ylabel("True Label")
plt.title("Confusion Matrix for Hand Gesture Recognition")

plt.tight_layout()

plt.savefig("confusion_matrix.png", dpi=300)

plt.show()