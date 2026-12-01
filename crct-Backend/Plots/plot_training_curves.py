import json
import os
import matplotlib.pyplot as plt
script_dir = os.path.dirname(os.path.abspath(__file__))
parent_dir = os.path.dirname(script_dir)
json_path = os.path.join(parent_dir, 'data', 'training_history.json')

if not os.path.exists(json_path):
    print(f"ERROR: File not found at {json_path}")
    exit(1)

with open(json_path, 'r') as f:
    data = json.load(f)

print(f"Loaded JSON from {json_path}")
print("Keys found:", list(data.keys()))

epochs = data.get('epochs', [])
train_loss = data.get('train_loss', [])
val_loss = data.get('val_loss', [])

if not epochs or not train_loss or not val_loss:
    print("Missing required data (epochs, train_loss, val_loss).")
    exit(1)

print(f"Epochs: {len(epochs)}  | Train loss: {len(train_loss)} | Val loss: {len(val_loss)}")
plt.figure(figsize=(8, 5))
plt.plot(epochs, train_loss, 'b-', linewidth=2, label='Training Loss')
plt.plot(epochs, val_loss, 'r-', linewidth=2, label='Validation Loss')
plt.xlabel('Epoch')
plt.ylabel('Loss')
plt.title('Training and Validation Loss Curves (CRCT)')
plt.legend()
plt.grid(alpha=0.3)

output_path = os.path.join(parent_dir, 'training_loss_curves.png')
plt.savefig(output_path, dpi=300, bbox_inches='tight')
print(f"Saved figure to {output_path}")
plt.show()