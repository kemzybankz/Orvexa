# Precision vs recall: A worked example for a spam classifier

**Revision:** /articles/ai-model-evaluation-precision-recall
**Category:** Artificial Intelligence
**Description:** Calculate precision, recall, accuracy and F1 with a 1,000-message worked example, and decide which mistakes matter.

Imagine you are testing a spam filter on 1,000 labelled messages. The following numbers are illustrative, not the result of training a real model. Of the 120 spam messages, the filter catches 80. It also incorrectly flags 20 normal messages.

| Actual class | Flagged as spam | Not flagged |
|---|---:|---:|
| Spam | 80 (TP) | 40 (FN) |
| Normal | 20 (FP) | 860 (TN) |

The question is not only whether the filter is usually right. A false positive may hide an important email, while a false negative may expose someone to unwanted or dangerous messages.

## Calculate the metrics

Open [Kloptic's classification metrics calculator](/tools/classification-metrics). Enter TP = 80, FP = 20, FN = 40, TN = 860.

- **Precision:** 80 / (80 + 20) = 80%. Of all messages flagged, 80% really are spam.
- **Recall:** 80 / (80 + 40) = 66.67%. It catches about two-thirds of the spam.
- **Accuracy:** (80 + 860) / 1,000 = 94%.
- **F1 score:** 2 × precision × recall / (precision + recall) ≈ 72.73%.

A model predicting every message as normal would have 88% accuracy, yet catch no spam at all. Its precision is undefined because it never predicts spam. That is why accuracy is insufficient when the positive class is relatively rare.

## Choose a threshold based on the cost of mistakes

Suppose a lower detection threshold produces 100 true positives, 40 false positives, 20 false negatives and 840 true negatives. These are a second hypothetical set, not a promise that a real model will behave this way. Recall rises to 83.33%, but precision falls to 71.43%. Accuracy remains 94%.

If false positives can hide important bank or medical messages, review flagged messages instead of automatically deleting them. If missing threats is more costly, consider improving recall while managing the review workload.

## A short evaluation checklist

1. Decide which class counts as positive.
2. Use labelled examples not used to train your model.
3. Report all four counts, not only a single score.
4. Compare realistic thresholds against the cost of errors.
5. Test on new messages and monitor drift after deployment.

The denominator of a metric matters. For example, when the test set contains zero positive examples, recall is undefined rather than proof of perfect detection.

Reference: [Google's machine-learning course on accuracy, precision and recall](https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall).

**Before publishing:** enter both examples in the calculator and take a screenshot of its real output. Explain that the numbers are synthetic.
