"use strict";
/* Group 1: the words beside the films of scenes/g1.js. Voice and schema: SCENES.md, "The words beside the film". */
RUSH.context({

"153275": {
  plain: "You know chain-of-thought monitoring: read the reasoning text to see what the model does. Here the model is told to write only dots before the answer, so there is nothing to read. The paper looks inside two open-weight LLMs and shows that the intermediate results sit in the residual stream at the dot positions. They can be read out there without training a probe.",
  beats: [
    "The glass slabs are the layers of the LLM, bottom to top. Each column is one token position: the question Q, four filler dots, and \"A:\" where the answer starts. The card on the right is the prompt, a made-up example. The model outputs 142. That needs two steps (add, then double), but the visible text between question and answer is only dots.",
    "The gold arcs are attention: information moves from Q into the dot columns, and from the dots to the answer position. Then the causal test. The gold dots fly in from a run on a different question. Its KV cache (the stored keys and values that later tokens attend to) replaces the cache at the four dot positions only. The output becomes the answer of that other question.",
    "Same tower, now with two rows of marks on the dot columns. Violet, in an early layer: a logit-lens readout there shows the retrieved facts. Mint, in a late layer: the combined result appears. Which layers exactly is schematic. On the right the main number: a decoder that gets hidden states only recovers the intermediate values in 80 to 95% of cases, as scored by an LLM judge.",
    "The dashed frame holds what was tested: two models and three task families. The red lines are outside: other models, and longer chains of hidden reasoning than these short tasks."
  ],
  parts: [
    ["DEEPSEEK V3 · KIMI K2", "The two open-weight frontier LLMs studied. One tower stands for both.", 0],
    ["TOY EXAMPLE", "A made-up prompt. The real tasks are fact retrieval, parallel arithmetic and string manipulation, with dots or counting sequences as filler.", 0],
    [". . . .", "Filler tokens the model writes instead of reasoning text. The tokens carry no content. Their positions give the model extra residual-stream columns to compute in.", 0],
    ["KV CACHE FROM ANOTHER EXAMPLE", "Keys and values of the attention layers, saved from a run on another question. Swapped in at the dot positions only. It is activation patching on what later tokens can attend to.", 1],
    ["other answer", "After the swap the model outputs the answer of the donor example. So the answer depends on what was computed at the dots.", 1],
    ["early: facts", "Logit lens means: apply the unembedding to a middle-layer state. At early layers of the dot positions it shows the looked-up values.", 2],
    ["late: composed", "In late layers the same readout shows the result of combining those values.", 2],
    ["80–95%", "Share of intermediate values recovered by the unsupervised decoding pipeline, with the strongest LLM judge, over both models and all three tasks.", 2]
  ],
  asks: [
    ["How is the unsupervised decoder different from a probe?", "A probe needs labels: the true intermediate value for every example. This pipeline takes only hidden states, with no labels and no training. The abstract does not say how it turns states into values."],
    ["Why does swapping the KV cache prove anything?", "Later tokens see earlier positions only through their keys and values. If replacing the dot positions alone changes the answer, the answer is computed from what sits at the dots, not only from the question tokens."],
    ["What does this mean for CoT monitoring?", "The text can be empty while the computation is still readable inside. So oversight is possible on these tasks, but it needs white-box access and not only the transcript."]
  ],
  gaps: "how the unsupervised decoder works, which layers are read, and how many filler tokens the tasks use."
},

"154497": {
  plain: "Activation patching gives one number per component: how much the output changes when you swap in that component's activation from another run. You read it as \"the importance of this head\". This paper derives that number again from causal mediation analysis and shows it has two parts: the head's own effect, and an interaction term that depends on the state of the other components. It is tested on the GPT-2 IOI circuit.",
  beats: [
    "GPT-2 on an indirect-object prompt that should end in \"Mary\". Two attention heads are marked, head A and head B. A gold flash means: this head gets its activation from a corrupted prompt. A alone: the output stays Mary. B alone: it stays Mary. Both together: the output flips to John. Scored one by one, both heads looked unimportant. The heads here are a toy example.",
    "The gold arc labelled INT links the two heads: the effect of one depends on the state of the other. On the right, the bar is what patching measures, the natural indirect effect (NIE). The violet part is the effect through this component alone. The gold part is the interaction. Patching reports only the total height, so you cannot see the split.",
    "A schematic plot. Left to right: how far the patched activation is from the clean one. Up: size of the interaction term. The gold line (INT) grows with distance. The violet line (affine) stays flat: if the model is locally affine around the clean run, the interaction is negligible. Both statements are proved in the paper. The curve shape is a drawing.",
    "Inside the frame: one model and one circuit. The theory is general, but the demonstrations are GPT-2 IOI only. Outside: other circuits and larger models."
  ],
  parts: [
    ["GPT-2 · IOI · TOY EXAMPLE", "Indirect object identification: \"Mary and John ... John gave a drink to\" should continue with Mary. The best-studied circuit in GPT-2 small.", 0],
    ["head A / head B", "Two attention heads of the circuit. Which real heads show this effect is not in the abstract.", 0],
    ["INT", "Interaction effect: how much one component's causal effect changes with the state of other components. It can be positive or negative.", 1],
    ["WHAT PATCHING MEASURES (NIE)", "Natural indirect effect, a term from causal mediation analysis: the change in output when only this mediator takes its value from the other run.", 1],
    ["own effect", "The part of the NIE that goes through this component and does not depend on the others.", 1],
    ["CLEAN → PATCHED DISTANCE", "How different the swapped-in activation is from the original one. A corrupted prompt far from the clean one gives a large distance.", 2],
    ["affine", "A model that is a linear map plus a constant near the clean run. Then effects of components add up and there is no interaction.", 2]
  ],
  asks: [
    ["Does this mean my patching results are wrong?", "Not wrong, but conditional. A head's score holds for the state the other components were in. A head that only matters together with another one can score zero, and another can look larger than it is."],
    ["Can I remove the interaction with a better estimator?", "The abstract says the obvious fixes, a changed estimator or a changed unit of analysis, each fail in a predictable way. The advice is to measure INT and report it. A large INT says the conclusion depends on the prompt."],
    ["What do I lose if I rank heads one by one?", "Mechanisms that only show up when several components are patched together. Greedy ranking by NIE cannot find them. You need to search over groups."]
  ],
  gaps: "which heads show the effect in the real circuit, and how INT is estimated in practice."
},

"140099": {
  plain: "A position paper about chain-of-thought (CoT) oversight, with two small experiments on open-weight reasoning models. The usual argument is: the model shows its reasoning, so we can monitor it. The authors say this mixes four different properties: the trace is shown, the trace matches the activations, an outside monitor can judge the behaviour, and a small circuit can be found. They show cases where one holds and the next fails.",
  beats: [
    "Left: a reasoning model. The columns are three reasoning steps and the answer. The task is to analyse code for security vulnerabilities. The mint glow marks probes on the activations: they confirm that the content of the written steps is represented inside. Right: the LLM jury, several LLM judges that read the written trace and get a reference answer. Their verdict on whether the analysis is correct is unreliable.",
    "Second case, the mirror image. The task is now factual questions where the prompt contains a hint from an authority. The jury card switches to near-perfect: a monitor outside the model detects the target behaviour. But the pink dots are spread over the whole tower. Repeated mechanistic analyses find no small set of components that causes the behaviour.",
    "The four dots are the four properties, each with a one-line definition under it. A red cross between two dots says: having the left one does not give you the right one. Case 1 broke FAITHFUL to MONITORABLE. Case 2 broke MONITORABLE to LOCALIZABLE. The first cross is the known point that a shown trace need not match the computation.",
    "Inside the frame: two case studies. It is a position paper, so the evidence is small on purpose. Outside: other tasks and monitors, and closed models."
  ],
  parts: [
    ["REASONING MODEL", "An open-weight LLM that writes a reasoning trace before its answer. The abstract does not name it.", 0],
    ["PROBES: STEPS ARE FAITHFUL ✓", "Linear probes on internal activations that recover the content of key reasoning steps. So the written step is supported by what is inside.", 0],
    ["LLM JURY / EXTERNAL MONITOR", "LLM judges that see only text, plus a reference answer. Asked: is the model's analysis correct? Scored on held-out cases.", 0],
    ["reads the trace", "The monitor gets the written chain of thought and the output. It gets no activations.", 0],
    ["CIRCUIT SEARCH: NOTHING COMPACT ✗", "Several mechanistic analyses that look for a small causal circuit behind the hint-following behaviour. None isolates one.", 1],
    ["VISIBLE / FAITHFUL", "Visible: a trace is disclosed at all. Faithful: the content of each step is supported by internal activations.", 2],
    ["MONITORABLE / LOCALIZABLE", "Monitorable: a named monitor recovers the target property on held-out cases. Localizable: a compact causal mechanism can be found.", 2]
  ],
  asks: [
    ["How can a faithful trace be hard to monitor?", "Faithful only says the steps are really represented inside. Judging whether a security analysis is correct is a hard task of its own, and the jury is not good enough at it, even with a reference."],
    ["What should I do differently in my own paper?", "State for each claim: what access to the reasoning you had, which property you test, which monitor and how good it is, the held-out protocol, the baseline, and the type of evidence."]
  ],
  gaps: "which models, which probes and layers, and what exactly the target behaviour in the authority-hint case is."
},

"148296": {
  plain: "Gradient attribution needs a differentiable target, normally one logit. But \"did the model solve this multi-step problem\" is a yes or no about the whole generated text, and you cannot backpropagate through sampling. This paper takes the policy-gradient trick from reinforcement learning to send that outcome back through every generated token. Path integration, as in Integrated Gradients, then gives a score per neuron or SAE feature.",
  beats: [
    "One LLM. The columns are positions in the generated text: the question Q, three reasoning steps, the answer. White light runs up as the model generates. On top is the outcome: correct. That tick is what the method explains. It comes from checking the final answer, so it is not a function you can differentiate.",
    "Gold light now runs down every column. This is the outcome signal going backward. In a policy gradient you differentiate the log-probability of each generated token and weight it by the outcome, the reward. So every internal component gets a gradient at every step, not only at the last token. Path integration then sums such gradients along a path from a baseline activation to the real one.",
    "Four mint marks: the components with the highest scores, labelled outcome-relevant. They are few. Then the crosses: the authors intervene on these components and the reasoning outcome changes. The film draws correct turning into wrong. The abstract only says reasoning ability can be modulated. Positions and count are schematic.",
    "The frame is almost empty of detail because the abstract is: no model, no task, no number. Outside: effect sizes, and interactions that a linear method cannot see."
  ],
  parts: [
    ["LLM · MULTI-STEP REASONING", "An LLM generating a multi-step solution. Which model and which benchmark is not in the abstract.", 0],
    ["correct ✓", "The outcome-level signal: a check of the final answer. One bit for the whole generation.", 0],
    ["OUTCOME SIGNAL ↓", "The outcome used as a reward and sent back through all generated tokens with a policy gradient.", 1],
    ["outcome-relevant", "Neurons or sparse features with a high Integrated Policy Gradient (IPG) score. The paper calls them mediators of the outcome.", 2],
    ["INTERVENE ON THEM", "Change the activations of the top-scored components during generation and measure reasoning performance again.", 2],
    ["wrong ✗", "The outcome after the intervention, as drawn. It is the causal check that the scores mean something.", 2]
  ],
  asks: [
    ["How is this different from attribution patching?", "Attribution patching takes the gradient of one logit at one position. Here the target is the outcome of the whole generation and gradients are collected over all generated tokens. Both are first-order approximations of an intervention."],
    ["Why does a policy gradient work here?", "You cannot differentiate the reward, but you can differentiate the log-probability of the actions that led to it. Here the actions are the sampled tokens. This is the REINFORCE idea from RL."],
    ["Where are the limits of the method?", "The abstract calls it a linear approximation of causal mediation analysis. Effects that need two components together are outside what it can measure."]
  ],
  gaps: "which models and tasks, the baseline of the path integral, and how large the intervention effects are."
},

"148556": {
  plain: "This is input attribution for LLMs: which input tokens mattered for the prediction. Classic gradient methods explain one number, the logit of one target token. This paper takes the Jacobian of the output with respect to the input and projects it onto different directions in output space. Depending on the direction you get a token map for one logit, for the shape of the whole distribution, or for the confidence.",
  beats: [
    "Bottom row: six input tokens of a made-up sentence. The bars on top are the next-token distribution, one bar per candidate token. One bar turns mint: the single logit being explained, SEMANTIC SCOPE. The arrow points down to the input. The tiles light up by how much each input token moves that one logit. Here \"storm\" is brightest.",
    "Same sentence, two more views. First all bars turn mint: FISHER SCOPE asks which tokens change the shape of the whole distribution, and the tile map changes. Then the tallest bar grows and the rest shrink: TEMPERATURE SCOPE asks which tokens make the distribution sharper or flatter. Now \"may\" lights up. Each map costs one backward pass. The maps are invented for the picture.",
    "Right side: cost. One mint dot is the single backward pass a Jacobian Scope needs. The pink dots are Integrated Gradients, which needs one backward pass for every step on its path from a baseline to the input. The abstract says the quality matches or beats it, but gives no scores.",
    "Inside the frame: six LLMs and two datasets. Outside: other tasks, and a causal check that the tokens a scope marks really control what it claims."
  ],
  parts: [
    ["TOY EXAMPLE · INPUT TOKENS", "A made-up prompt. One tile per input token. Brighter means a larger attribution score for that token.", 0],
    ["NEXT-TOKEN DISTRIBUTION", "The model's predicted probabilities for the next token, from the logits at the last position.", 0],
    ["SEMANTIC SCOPE · ONE LOGIT", "Project the Jacobian onto one target token. This is the classic question: which inputs raise this logit.", 0],
    ["FISHER SCOPE · SHAPE OF THE DISTRIBUTION", "Uses the Fisher information metric, which measures how far apart two distributions are. Marks tokens that would change the prediction the most.", 1],
    ["TEMPERATURE SCOPE · CONFIDENCE", "Marks tokens that control how peaked the distribution is, as if they turned the sampling temperature.", 1],
    ["BACKWARD PASSES PER ATTRIBUTION", "Compute cost. A vector-Jacobian product is one backward pass, like one gradient.", 2],
    ["INTEGRATED GRADIENTS", "A standard method: average the gradient over many inputs between a baseline and the real input. Accurate but costly.", 2]
  ],
  asks: [
    ["What is a vector-Jacobian product?", "The Jacobian J holds the derivative of every output logit with respect to every input embedding. It is too big to build. Backprop started with a vector v returns v times J in one pass. Choosing v is choosing the question."],
    ["How is this different from patching?", "It is a gradient, so a local statement about small changes of the input embeddings. Nothing is intervened on. The fence says the same: causal checks of each scope are missing."],
    ["What can I learn with it that a logit map does not show?", "Which token makes the model uncertain, for example a hedge word. The case studies use it on instruction following, translation and in-context time-series forecasting."]
  ],
  gaps: "the exact output directions used for the Fisher and Temperature Scopes, and all evaluation scores."
},

"149996": {
  plain: "This is model forensics on weights, not interpretability of activations. Open models get fine-tuned and uploaded again, and you want the family tree: which checkpoint is the parent and which the child. Weight similarity tells you two checkpoints are related, but it is symmetric. The paper adds a third checkpoint from the same family, the witness, and uses it to find the direction. No prompts and no training, only weights.",
  beats: [
    "Two dots, A and B: two checkpoints of one model family, drawn as points in weight space. The line between them stands for any similarity measure: weight cosine, representation similarity, a behavioural fingerprint. The formula states the problem: similarity(A, B) equals similarity(B, A). You learn they are relatives. You do not learn which one was fine-tuned from the other.",
    "The gold dot is the witness, a third checkpoint from the same family. Gold lines connect it to A and to B. Now the geometry around A can be compared with the geometry around B. The small mint dots that fan out of A show the idea: a parent is a point from which fine-tunes branch out, and that leaves an asymmetry. The exact statistic is not in the abstract.",
    "The line between A and B becomes an arrow: PARENT → CHILD. A, the candidate that looks like a branching point, is called the source. On the right the main number: with one witness and Frobenius cosine as the similarity, 95.3% of parent-child decisions get the right direction, over 176 LLM checkpoints in 16 families.",
    "Inside the frame: white-box access and LLM families. Outside: models you reach only through an API, and a family where no third checkpoint exists."
  ],
  parts: [
    ["WEIGHT SPACE · ONE MODEL FAMILY", "Each checkpoint is one point: all its weights as one long vector. A family is a base model with its fine-tunes and merges.", 0],
    ["A / B", "Two checkpoints already known to be related. The question is only the order.", 0],
    ["similarity(A, B) = similarity(B, A)", "Any pairwise score gives the same value in both directions. So it cannot orient the pair.", 0],
    ["WITNESS · THIRD CHECKPOINT", "Another model from the same family. It is the reference point that makes A and B look different.", 1],
    ["branches like a parent", "The paper's intuition: the overlap statistics anchored at a parent and at a child have different distributions.", 1],
    ["PARENT → CHILD", "The output of the test: a direction for the pair.", 2],
    ["95.3%", "Share of parent-child decisions oriented correctly by the one-witness test with Frobenius cosine (cosine of the flattened weight matrices).", 2]
  ],
  asks: [
    ["Why can a third checkpoint break the symmetry?", "My reading: fine-tunes of one parent each move away from it in their own direction. Seen from the parent, child and witness changes are unrelated. Seen from the child, the witness looks different. The abstract gives no formula."],
    ["Is this interpretability?", "Only in the wide sense. It reads weights to learn a model's history, not what the model computes. It is useful when you want to know which base a fine-tune came from."],
    ["What if someone prunes or adds noise to hide the origin?", "The abstract says the signal survives weight noise and sparse pruning. A variant that first reduces the weights with SVD is more robust than plain Frobenius cosine."]
  ],
  gaps: "the definition of witness overlap, which weight matrices are compared, and how the witness is chosen."
},

"151981": {
  plain: "Model forensics: is the suspect model a disguised copy of the victim model, after fine-tuning, pruning or merging? After such changes the weights are different numbers, so you cannot compare them directly. The idea here: the way attention patterns react to a small edit of the prompt stays the same in a derived model. AttnDiff records that reaction in both models and compares the two records with CKA.",
  beats: [
    "Two towers with the same four tokens. Left: the victim model, the original that its owner wants to protect. Right: the suspect, drawn in violet because its weights are no longer the same numbers. The gold question is the whole task: was the right one derived from the left one?",
    "The card on top is a prompt pair. First \"The key is red\", then the same sentence with one edit, \"The key is not red\", which creates a conflict in meaning. Both models read both versions. The gold arcs are attention that changed between the two versions. They have the same shape in both towers. The arcs are a drawing, not measured heads.",
    "Right: two bars of CKA similarity between the fingerprints of two models, using 60 prompt pairs. Mint: the suspect really is a derivative of the victim, above 0.98. Pink: a model from an unrelated family, below 0.22. The gap is wide, so a threshold between them separates the cases.",
    "Inside the frame: open-weight families from 3B to 14B. Outside: suspects behind an API, where attention cannot be read, and an owner of a stolen model who actively tries to evade the test."
  ],
  parts: [
    ["VICTIM MODEL", "The original open-weight LLM. Its owner wants to prove that another model was made from it.", 0],
    ["SUSPECT · FINE-TUNED?", "A model that may be a copy after fine-tuning (also PPO or DPO), pruning, compression or merging.", 0],
    ["DERIVED FROM IT?", "The yes or no question the fingerprint must answer.", 0],
    ["TOY EXAMPLE", "One probe: a pair of prompts that differ by a minimal edit which flips or conflicts the meaning. Made up for the film.", 1],
    ["SAME SHIFT IN ATTENTION", "The fingerprint: attention maps on the edited prompt minus those on the original, summarised by a compact spectral descriptor.", 1],
    ["CKA SIMILARITY · 60 PROBES", "Centered kernel alignment. It compares two sets of representations of the same inputs and ignores rotation and scale. 1 means the same geometry.", 2],
    ["DERIVATIVE / UNRELATED", "The two groups of model pairs the score must separate.", 2]
  ],
  asks: [
    ["Is a \"probe\" here a linear probe?", "No. In this paper a probe is a test prompt pair. Nothing is trained. 60 probes means 60 edited prompt pairs."],
    ["Why would attention survive fine-tuning?", "Fine-tuning moves all weights a little, but which token reads from which when the meaning flips is a property of the whole network and moves less. That is the paper's bet, and the scores support it."],
    ["Why CKA and not cosine similarity?", "CKA compares the pattern of similarities between inputs, not the raw vectors. So it does not need the two models to share a basis, and pruning or merging does not break the comparison."]
  ],
  gaps: "which heads and layers are read, what the spectral descriptor is, and tests against deliberate evasion."
},

"152967": {
  plain: "Can an LLM be trained to describe its own internals in words? The setup: run normal interpretability tools on a target model to get true answers (what a feature encodes, what an intervention does, which input tokens matter). Then fine-tune a model to output those answers as text. Main finding: a model that explains itself does better than another model that explains it, even a stronger one.",
  beats: [
    "Left: the target model with one internal feature marked gold, feature F. Right: a question to the model about that feature and its answer in plain language. The example is made up. How the feature is handed to the explainer, as an injected vector or in another way, is not in the abstract.",
    "The three gold lines on the right are the three kinds of training data. Each comes from an existing tool that gives a checkable answer: descriptions of features, results of interventions on activations, and attributions to input tokens. The gold dots carry them into the tower: the model is fine-tuned on tens of thousands of such question and answer pairs.",
    "A second, bigger tower appears on the right: a different, more capable model, fine-tuned in the same way to explain the target's feature F (pink arc). The mint arrow is the target explaining itself. Self-explanation generalises better to new questions. The abstract gives no number, and the film says so.",
    "Inside the frame: the three explanation types. Outside: explanations that no existing tool can check, and all accuracy numbers."
  ],
  parts: [
    ["TARGET MODEL", "The LLM whose internals are being described. In the self-explanation setting it is also the model that writes the description.", 0],
    ["feature F", "One internal feature of the target model, for example an SAE latent or a direction. The gold dot is where it lives.", 0],
    ["TOY EXAMPLE", "An invented question and answer of the first explanation type.", 0],
    ["GROUND TRUTH FROM INTERP TOOLS", "Labels made by existing interpretability methods and used as the correct answers for fine-tuning and scoring.", 1],
    ["what a feature encodes", "Type 1: a text description of the information a feature carries.", 1],
    ["causal structure", "Type 2: what happens downstream when an internal activation is changed, as a patching experiment would show.", 1],
    ["token influence", "Type 3: which input tokens had the most effect on the output.", 1],
    ["OTHER, MORE CAPABLE MODEL", "A different LLM trained as explainer of the same target. It does worse than the target on itself.", 2]
  ],
  asks: [
    ["Why should self-explanation be better?", "The paper's term is privileged access. Explainer and target share weights, so the activation in question is in a format its own layers already process. A different model must first learn a foreign activation space."],
    ["How is this different from autointerp?", "In autointerp an outside LLM sees top-activating texts and guesses a label. Here the description is the trained output of the model itself, and the tool labels serve as training data and as the test."],
    ["Can I trust the explanations?", "Only as far as the tools that made the labels. Generalisation to new queries is called non-trivial, not complete. And nothing is known about cases no tool can check."]
  ],
  gaps: "which models, how a feature or activation is passed to the explainer, and all accuracy numbers."
}

});

RUSH.context({

"153599": {
  plain: "Model diffing: you have a base model and a fine-tuned copy, and you want to know what the fine-tune taught. Known methods compare activations and need the weights. This one, Contrastive Decoding Diffing (CDD), needs only the next-token logits of both models. It generates text while it amplifies the difference between the two logit vectors, and the memorised training facts come out word for word.",
  beats: [
    "Two boxes on the left: the base model and its fine-tuned version. The auditor can only ask each one for next-token logits. Both get the same text. The bars in the middle are those logits, one pair per candidate token: violet from the base, mint from the fine-tune. Most pairs are almost equal. For one token the fine-tune is a bit higher.",
    "The card on the right is the text that generation starts from: a raw pre-fill, sent without the chat template, and so vague that it fits any topic. The gold bar is the trick. At each decoding step you take fine-tuned minus base and scale it up. The token that the fine-tune prefers a little now wins clearly. It is appended and the step repeats.",
    "The mint line in the card is the continuation. The brackets are placeholders for what the paper reports: exact drug names, vote counts and measurements that were implanted by the fine-tuning data. Below: the pipeline runs about 120 times faster than Activation Difference Lens (ADL), the white-box baseline, and recovers more.",
    "Inside the frame: narrow fine-tunes on four architectures. Outside: cases with no base model to subtract, and fine-tunes on chain-of-thought data. Near-perfect recovery is reported only for the non-CoT ones."
  ],
  parts: [
    ["BASE MODEL / FINE-TUNED", "The original model and a copy that was narrowly fine-tuned on documents with implanted facts. The auditor does not see that data.", 0],
    ["LOGITS ONLY", "The access level: the full next-token score vector of each model at each step. No weights, no activations. The paper calls this grey-box.", 0],
    ["NEXT-TOKEN LOGITS", "Scores over the vocabulary for the next token, from both models on the same prefix. Six tokens are drawn.", 0],
    ["TOY EXAMPLE · RAW PRE-FILL", "The start of the text to continue. It needs no knowledge of the fine-tuning topic. The wording here is made up.", 1],
    ["AMPLIFY  (FINE-TUNED − BASE)", "Contrastive decoding: sample from the fine-tuned logits plus a multiple of the difference to the base logits.", 1],
    ["[exact drug name] [vote count] [measurement]", "Placeholders. The paper recovers such details verbatim; the abstract does not quote them.", 2],
    ["~120×", "End-to-end speed-up over ADL, on four architectures from 1B to 32B parameters.", 2]
  ],
  asks: [
    ["Why skip the chat template?", "My reading: inside the template the model plays the assistant and answers the user. Without it the model only continues text, and what the fine-tune added to plain continuation shows directly. The abstract calls this the raw finetuning prior."],
    ["How is this different from activation diffing?", "ADL subtracts activations of the two models at a chosen layer and interprets the difference. That needs weights and a layer choice, and gives a vague topic. CDD subtracts at the output only and lets the model write out the content."],
    ["Can I run this on a model behind an API?", "Only if the API gives full next-token logits for a raw prefix, from both models. Most public APIs do not. With open weights it is easy: two forward passes per token."]
  ],
  gaps: "the amplification factor, the exact pre-fills, and how recovery is scored."
},

"154333": {
  plain: "After a fine-tune you want to know which behaviour it added. The normal way is to run the model and look at outputs or activations. This paper reads the weights. A LoRAcle is an LLM that takes the weights of a LoRA adapter as input and answers questions about it in text. It is trained on many LoRAs whose training documents are known, so questions with known answers cost nothing.",
  beats: [
    "Left: the grid is the weight update of one LoRA adapter, drawn as one square of numbers. Middle: the LoRAcle, an LLM. Its first input positions, marked ΔW, are filled with those weights. Then comes a question (Q). Right: the question and the answer as text. The example is made up. How weights are turned into input tokens is not in the abstract.",
    "Top left: many small tiles, each one LoRA. Each was trained on its own small set of pre-training documents. Because the documents are known, questions about them have known answers. The gold arrow: these triples of LoRA weights, question and answer train the LoRAcle. No human writes a label, so it is called self-supervised.",
    "The plot on the right is a schematic. Left to right: number of LoRAs in the training set. Up: performance of the LoRAcle. It keeps rising up to the gold mark at 100K LoRAs. The label on top: the best reported result on AuditBench, a benchmark of models with planted hidden behaviours that an auditor must find.",
    "Inside the frame: the two base models for which LoRAcles were trained. Outside is what the abstract itself admits: it hallucinates, it reports only the most salient change, and scaling past 100K may need changes."
  ],
  parts: [
    ["LORA ADAPTER WEIGHTS", "The low-rank matrices that a LoRA fine-tune adds to a base model. They are the input here. The adapted model is never run.", 0],
    ["LORACLE (AN LLM)", "A fine-tuned language model that reads adapter weights and a question, and writes an answer.", 0],
    ["ΔW", "Input positions that hold the adapter weights. The encoding is not described in the abstract.", 0],
    ["TOY EXAMPLE", "An invented question and answer about a backdoored adapter.", 0],
    ["ONE LORA PER SMALL DOCUMENT SET", "The training data for the LoRAcle: up to 100K adapters, each trained on a few pre-training documents.", 1],
    ["SELF-SUPERVISED Q&A", "Questions about the documents an adapter was trained on. The answers are known because the documents are known.", 1],
    ["TRAINING LORAS", "Size of the LoRAcle's training set. Performance grows smoothly with it.", 2],
    ["STATE OF THE ART ON AUDITBENCH", "The claim from the abstract. No score is given there.", 2]
  ],
  asks: [
    ["Why would questions about documents teach behaviours?", "That is the surprising transfer. Training only teaches: read weights, say what text the adapter saw. At test time the same skill describes behaviours such as backdoor triggers. The abstract reports that it works, not why."],
    ["How is this different from asking the fine-tuned model?", "The fine-tuned model is never run. A backdoored model behaves normally until the trigger appears, so its outputs show nothing. The weights contain the trigger whether it fires or not."],
    ["Does it work on a full fine-tune?", "Partly. The abstract says LoRAcles can describe some learned behaviours from the weights of a full-parameter fine-tune. It gives no detail on how the weight difference is fed in."]
  ],
  gaps: "how weights are encoded as input, the LoRA rank, and the AuditBench scores."
},

"154483": {
  plain: "This is training-data attribution: which training examples are responsible for this output of the LLM? The classic tool is the influence function. It compares the gradient of the test example with the gradient of every training example. Storing those gradients for a large LLM is not possible. RISE keeps only the gradient at the output layer and compresses it with a sketch, a random projection that preserves dot products.",
  beats: [
    "Left: an LLM that processes one training example. The pink light in all columns means: its gradient is computed through every layer. Right: the pink block is the index, the stored gradients of all training examples that you search later. For a 32B model the block does not fit in memory.",
    "Now only the top row is lit mint: the readout, the last layer that maps the hidden state to token logits. There the gradient of the weight matrix is an outer product of two vectors: the final hidden state and the prediction error (predicted probabilities minus the true token). You store two vectors, not a matrix. The mint arrow: they are compressed with CountSketch into the small mint block.",
    "Bars: storage needed for the index, with RISE set to 1. RapidIn, an earlier gradient-based method, needs up to 112 times more. On the 32B model the gradient baselines run out of memory and RISE still runs.",
    "Inside the frame: two open model families and three tasks. Outside: influence that flows through earlier layers, which this method does not look at by design."
  ],
  parts: [
    ["LLM · UP TO 32B", "The model whose training data is being traced. OLMo and Pythia models, from 14M to 32B parameters.", 0],
    ["INDEX: GRADIENTS OF ALL LAYERS", "What gradient-based attribution normally stores: one compressed gradient per training example, over the whole network.", 0],
    ["OUT OF MEMORY", "At 32B parameters the baselines RapidIn and ZO-Inf cannot build their index.", 0],
    ["readout", "The output layer, the unembedding. The abstract says influence signals concentrate there.", 1],
    ["SKETCHED READOUT INDEX", "The RISE index: per example, two CountSketch-compressed channels. The paper calls them a lexical channel (RH) and a semantic channel (GH).", 1],
    ["INDEX STORAGE (RISE = 1)", "Disk or memory needed to keep the index, relative to RISE.", 2],
    ["RAPIDIN / RISE", "RapidIn is the gradient baseline. RISE (Readout Influence Sketching Estimator) is this paper's method.", 2]
  ],
  asks: [
    ["Why is the output-layer gradient an outer product?", "Logits are W times h. With cross-entropy loss, the gradient with respect to W is (p minus the one-hot target) times h transposed. So two vectors describe the whole matrix, for each token."],
    ["What is CountSketch?", "A hashing trick. Each coordinate is added, with a random sign, into one of a small number of buckets. Dot products between sketched vectors stay about the same, so influence can be computed on the small version."],
    ["What do I do with the scores?", "Two uses. Look back: find the training examples behind a prediction, for example planted backdoor data. Look forward: score candidate data before training. Continued pretraining on RISE-selected data improved downstream results."]
  ],
  gaps: "how the two channels RH and GH are built exactly, the sketch size, and attribution accuracy numbers."
},

"154610": {
  plain: "This is a black-box attack on LLM APIs, not interpretability of internals. Providers hide the architecture of their models. Older attacks recovered the hidden size from top-k logits or the logit-bias option, so APIs now return only one log-probability per generated token. The paper shows the hidden size still leaks from those numbers, and that depth and parameter count can be estimated from response timing.",
  beats: [
    "Left: the API as a closed box. The violet arrow is all it returns: for each token it generates, the log-probability of that one token. Right: the grid is a matrix the attacker wants to fill. Rows are prompts, columns are one fixed set of output tokens. With one number per answer, only a few cells are known at first.",
    "The matrix fills up. The paper's trick, common set prompting, is to build many prompts that expose log-probs for the same set of tokens. Then the plot: the singular values of this matrix, largest first. They drop sharply at one index, the gold mark. That index is the estimate of the hidden dimension. The curve is a schematic.",
    "Bars: relative error of the estimated hidden dimension on 32 open models, where the true value is known. 23% on average over all models, 9% on mixture-of-experts (MoE) models.",
    "A pink bar joins: depth and parameter count, with error up to 53%, and only for models above three billion parameters. These come from time to first token plus the hidden-size estimate. The frame: all tests are on open-source models. Closed commercial models are outside."
  ],
  parts: [
    ["LLM API", "A model you can only send prompts to. The attack is called NightVision.", 0],
    ["1 log-prob per token", "The restricted output of current APIs: the log-probability of each decoded token, no top-k list, no logit bias.", 0],
    ["PROMPTS × SAME TOKEN SET", "One row per prompt, one column per token of a shared set. Built by common set prompting.", 0],
    ["LOG-PROB MATRIX", "The collected numbers. Its spectrum is what the attack analyses.", 0],
    ["SINGULAR VALUE INDEX", "Singular values of the matrix in descending order. A sharp drop shows its effective rank.", 1],
    ["hidden dim", "The width of the residual stream, d_model. Estimated as the position of the drop.", 1],
    ["RELATIVE ERROR · 32 OPEN LLMS", "Distance between estimate and truth, divided by the truth, averaged over models.", 2],
    ["DEPTH, PARAMS", "Number of layers and total parameters, estimated from time to first token (TTFT) and the hidden size.", 3]
  ],
  asks: [
    ["Why does the hidden size show in log-probs?", "Logits are the unembedding matrix times the final hidden state, a vector of size d. So logit vectors from any number of prompts lie in a subspace of dimension d, far smaller than the vocabulary. The matrix rank is about d."],
    ["How can timing give the depth?", "My reading: time to first token grows with the compute of one forward pass. If the width is known, the time left over points to the number of layers. Hardware and load add noise, so the error is large."],
    ["How is this interpretability?", "It is not about what a model computes. It is the linear-algebra fact behind the logit lens, turned into a security result: a restricted API still leaks architecture."]
  ],
  gaps: "how prompts are built to share a token set, the token budget, and any result on a commercial API."
},

"154919": {
  plain: "Attribution patching is the cheap version of activation patching: one forward and one backward pass give an estimate for every component at once, with a first-order Taylor step. It is the standard tool for circuit discovery, and sometimes it is badly wrong. This paper finds where the error comes from, gives a score that flags unreliable estimates, and adds a second-order correction that costs one more backward pass.",
  beats: [
    "Left: the model with one component marked gold, the patched one. Right: a schematic plot. Left to right: how far that component's activation is moved from its clean value to its corrupted value. Up: the change in the output metric. Violet is the true effect, which bends. Pink is attribution patching, a straight line with the slope at the clean point. The dashed red gap at full patch is the error.",
    "Where does the bend come from? Gold light runs up from the patched site through the layers above it. The pink dots mark those later layers, labelled nonlinear. The finding: most of the error comes from nonlinearities downstream, not from curvature at the patched component. The red flag is the reliability score: it marks an estimate that should not be trusted.",
    "A mint line appears and lies on the violet one: attribution patching plus the HVP correction. A Hessian-vector product gives the second-order Taylor term along the patch direction and costs one more backward pass. The mint text on top is the reported comparison: a multi-step version matches or beats Integrated Gradients for less compute.",
    "Inside the frame: five model families from 124M to 9B parameters, with random-token and name-swap corruptions. Outside: larger models and other kinds of corruption. The abstract has no error numbers."
  ],
  parts: [
    ["PATCH ONE COMPONENT", "The usual setup: a clean run and a corrupted run, and one head, neuron or feature whose activation is swapped.", 0],
    ["patched", "The component under test. Its activation moves from the clean value toward the corrupted one.", 0],
    ["PATCH SIZE (CLEAN → CORRUPTED)", "0 is the clean activation, the right end is the full swap that activation patching does.", 0],
    ["true effect", "What real activation patching measures: run the model again with the swapped activation. Exact but one forward pass per component.", 0],
    ["attribution patching", "Gradient of the metric times the activation difference. A linear extrapolation from the clean point.", 0],
    ["nonlinear", "Layers after the patched site: attention softmax, MLP activations, layer norm. They bend the response to a large patch.", 1],
    ["⚑ UNRELIABLE", "The paper's reliability score says this component's linear estimate is far off. The formula is not in the abstract.", 1],
    ["+ HVP correction", "Adds the leading second-order term, computed as Hessian times the patch direction.", 2]
  ],
  asks: [
    ["What is a Hessian-vector product?", "The Hessian is the matrix of second derivatives and is far too large to build. But Hessian times one vector can be computed with one extra backward pass. Here the vector is the patch direction, clean to corrupted."],
    ["When should I doubt my attribution patching scores?", "The paper's workflow is Screen-Flag-Fix: run the cheap estimate everywhere, flag components with a bad reliability score, and spend the correction only on those. So you do not guess, you compute the flag."],
    ["Is the corrected estimate exact?", "No. It removes the leading error term and higher-order terms stay. The multi-step variant splits the path into pieces, as Integrated Gradients does, to reduce them further."]
  ],
  gaps: "the formula of the reliability score, which five model families, and all error numbers."
},

"155280": {
  plain: "After normal supervised fine-tuning (SFT) the new behaviour is spread over the model, and nothing lets you switch it off cleanly at inference. This paper changes the fine-tuning itself: it forces the behaviour into a small set of channels, called a carrier. Because the behaviour then depends on those few channels, a learned soft prompt can switch it off again without any change to the weights.",
  beats: [
    "One LLM after standard fine-tuning. The columns are token positions: a soft-prompt slot that is still empty, then the user text. The violet dots at many layers and positions say: the parts that carry the new behaviour are everywhere. Output on top: the fixed reply that the fine-tune taught. A toy example.",
    "A second tower appears on the right: the same fine-tuning task, trained with LCDD. During training, masks that open or close channels are optimised together with the weights, under a budget that protects task performance. The result is the three mint dots, the carrier. The output is the same fixed reply.",
    "Gold light in the first column of both towers: the SFT-Eraser, a soft prompt, which means trained input embeddings and no text. In the right tower gold arcs go from it to the carrier channels and crosses appear on them. Output: the base reply, as before fine-tuning. In the left tower the same procedure is tried and the fixed reply stays.",
    "Inside the frame: models fine-tuned with LCDD, on three behaviour types. Outside: fine-tunes that already exist. The method cannot reverse a model that was trained the normal way."
  ],
  parts: [
    ["STANDARD SFT · TOY EXAMPLE", "A model fine-tuned in the normal way on prompt and response pairs. The behaviour here is a fixed response.", 0],
    ["[soft]", "The position of the soft prompt: a few input vectors that are learned by gradient descent and are not real tokens.", 0],
    ["fixed reply", "The behaviour installed by fine-tuning. The paper also tests safety and style behaviours.", 0],
    ["LCDD · SPARSE CARRIER", "Loss-Constrained Dual Descent: fine-tuning that learns routing masks and weights together, under an explicit utility budget.", 1],
    ["carrier", "The sparse subnetwork that the behaviour is compressed into. It is necessary for the behaviour by construction.", 1],
    ["SFT-ERASER: A SOFT PROMPT, NO WEIGHT CHANGE", "A soft prompt fitted by activation matching on the carrier channels. When it is prepended, the behaviour reverts.", 2],
    ["base reply ✓", "The answer the model gave before fine-tuning. It returns in the LCDD model only.", 2]
  ],
  asks: [
    ["How is this different from finding a circuit after training?", "A circuit found afterwards is correlated with the behaviour. Ablating it often does not remove the behaviour, because other paths take over. Here the sparsity is built in during training, so the carrier is necessary."],
    ["Why does the eraser fail on standard SFT?", "There is no small target. The prompt is fitted to match activations on a few channels. In a standard fine-tune the behaviour has many redundant paths, and one prompt cannot move all of them."],
    ["How is this different from steering?", "Steering adds a vector to the residual stream at inference. Here nothing is added inside. The trigger is part of the input, and the work was done earlier, by shaping where the fine-tune writes."]
  ],
  gaps: "what a channel is (neuron, head or dimension), how sparse the carrier is, and which models."
},

"155877": {
  plain: "This is mostly a behavioural study, with a small SAE part at the end. In cognitive science you ask people to list properties of a word. For abstract words like \"justice\", people name feelings, situations and social context. The paper gives the same task to 21 LLMs. The models mostly list associated words, and their answers correlate only weakly with human answers.",
  beats: [
    "Two cards for the word \"justice\". Left, in mint, what a person lists: feelings and situations. Right, in violet, what an LLM lists: words that occur near \"justice\" in text. The four items on each card are a toy example. The faint line at the bottom of each card names the category of the answers.",
    "The pink arrows summarise the comparison after all answers are sorted into categories. Up arrow: LLMs produce too many word associations. Down arrow: too few properties tied to emotion and internal states. The pattern is the same across the 21 models and across the experiments.",
    "Bars: Pearson correlation with the human responses. Pink: the best of the 21 LLMs, 0.37. Mint: humans against other humans, above 0.9. So people agree with each other strongly, and the gap is not noise in the human data.",
    "The cards are gone. Left: an SAE on LLM activations with two latents lit, named sensorimotor and social. So features for grounding dimensions exist inside. The caption adds the other finding: when models are asked to rate words on these dimensions, they agree with humans better. The red line is the open question why free generation does not use this."
  ],
  parts: [
    ["PROPERTIES OF “JUSTICE” · TOY EXAMPLE", "The property-generation task: name things that are true of this concept. The listed items are invented.", 0],
    ["HUMAN / LLM", "Answers of human participants from published experiments, and answers of the models to the same instruction.", 0],
    ["EMOTION · SITUATIONS", "What human answers to abstract words are mostly about.", 0],
    ["WORD ASSOCIATIONS", "Answers that are only related words, with no experience behind them. Models over-produce this category.", 0],
    ["too many associations", "The direction of the difference between models and humans, after coding the answers.", 1],
    ["PEARSON r WITH HUMAN ANSWERS", "Linear correlation between model and human response data. 1 would be the same pattern.", 2],
    ["sensorimotor / social", "Two grounding dimensions for which SAE features were found. The names come from the cognitive-science categories.", 3],
    ["GROUNDING FEATURES EXIST INSIDE", "The claim of the SAE part: the information is represented, even though free generation does not show it.", 3]
  ],
  asks: [
    ["What does grounding mean here?", "What the meaning of a word is tied to. \"Cup\" is tied to seeing and holding one. An abstract word has no such object, so in people it is tied to emotions, bodily states and social situations."],
    ["How is the SAE used?", "The abstract only says that SAEs identify features connected to grounding dimensions. It does not say on which model or layer, or whether the features were steered to test them."],
    ["Why would ratings align but generation not?", "The paper leaves it open. One reading, mine: a rating question names the dimension, so the feature is addressed directly. Free generation follows the most likely continuation, and that is words that co-occur."]
  ],
  gaps: "which model and layer the SAE reads, how answers are coded into categories, and any causal test."
},

"148276": {
  plain: "LLMs pass the classic false-belief test from child psychology. Is there a circuit for reasoning about minds, or something more general? This paper does activation patching on attention heads of Qwen2.5-14B-Instruct, with prompt sets that vary belief, world state and answer independently. It finds heads that detect \"an earlier record differs from the world now\". They work the same when the record is a photo.",
  beats: [
    "The tower is Qwen2.5-14B-Instruct. The chips are a few tokens of the story. The card holds the full prompt: Sally puts the ball in the basket and leaves, Anne moves it to the box. Where will Sally look? The model answers basket: the place Sally last saw the ball, not the place where it is. A toy version of the vignettes.",
    "Two groups of heads found by patching. Mint, in the middle layers, labelled belief ≠ world: they matter when the earlier representation and the present state of the world disagree. Violet, in later layers, labelled fetch answer token: they bring the right location word to the output. The arcs are attention between story positions. All positions are schematic.",
    "The card now holds another story: a photo shows the ball in the basket, then Anne moves it. What does the photo show? Still basket, but no person holds a belief here. The mint heads flash gold: patching them matters in this version too. The label says it: same heads, no agent, no mind to model. The chips under the tower still show the Sally story.",
    "Inside the frame: one model and classic false-belief vignettes. Outside: other models, and social reasoning that is richer than this one test."
  ],
  parts: [
    ["QWEN2.5-14B-INSTRUCT", "The only model studied. All heads and layers refer to it.", 0],
    ["TOY EXAMPLE", "A short Sally-Anne story. The paper uses matched sets of such prompts.", 0],
    ["basket", "The correct answer of the false-belief test: the place of the ball in Sally's belief, not its real place.", 0],
    ["belief ≠ world", "A population of mid-layer attention heads that track divergence between an initial representation and the current world state.", 1],
    ["fetch answer token", "A separate population of later-layer heads that retrieve the answer token. The two groups can be dissociated and they compose.", 1],
    ["SAME HEADS · NO AGENT, NO MIND TO MODEL", "The false-photo control: the same mid-layer heads are causally relevant although there is no belief and no perspective to take.", 2]
  ],
  asks: [
    ["Why is the photo the right control?", "A photo is an outdated record of the world, like a false belief, but there is no person. A mechanism special to minds would not be needed for the photo story. The same heads are needed, so it is not special to minds."],
    ["How do they separate belief from answer?", "With matched prompt sets. In some pairs only the agent's belief changes, in some only the world state, in some only the correct answer token. Patching between such pairs shows which heads carry which variable."],
    ["So is this theory of mind?", "The paper argues against two accounts: a special mentalizing circuit, and memorised vignettes. It finds a general mechanism for \"record and reality differ\", reused for beliefs. What to call that is a matter of definition."]
  ],
  gaps: "which heads and layers, the size of the patching effects, and how many vignettes."
}

});

RUSH.context({

"148824": {
  plain: "Psychology measures traits with questionnaires, called scales, and scores on different scales correlate across people. Here 14 LLMs get one real person's answers on one scale and must predict that person's answers on six other scales. The models reproduce the human correlations and make them stronger. The paper then looks for the same structure in activations, with contrastive directions and probes.",
  beats: [
    "Two scatter plots, both schematic. One dot is one person. Across is the score on scale A, up is the score on scale B. Left, violet: the 272 real people. The cloud is wide, so the two scales are loosely related. Right, pink: the same people, but scale B is now predicted by the model from scale A. The cloud is thin: the model's correlation is stronger than the real one.",
    "Right: a cloud of activations of one model, with arrows. Each arrow is a contrastive direction for one scale, a difference between activations for two contrasting conditions. The mint arrows, scale A and scale B, belong to scales that correlate in people, and they point in similar directions. The white arrow, an unrelated scale, points elsewhere. This geometry shows in large instruct models, not in base models.",
    "The number on the right is a correlation across the 14 models. Each model has two values: how well its directions follow the psychometric relations (geometry strength), and how much it over-states correlations in its outputs (amplification). The two go together with r = 0.68. This stays when model size is controlled for.",
    "The arrows are replaced by two horizontal ranges on one axis: amplification, where the dashed line at 1 is the human level. Mint: amplification measured in activations with probes, a narrow range across models. Pink: measured in outputs, a wide range. The paper names this difference readout attenuation. Outside the frame: other model families, and a causal test of the directions."
  ],
  parts: [
    ["REAL PEOPLE (N = 272)", "Questionnaire answers of 272 real individuals. They are the input to the models and the reference for the correlations.", 0],
    ["MODEL PREDICTIONS", "The model sees one person's answers on one scale and fills in the other six scales for that person.", 0],
    ["SCALE A → SCALE B", "Axes of the scatter: score on the given scale against score on a predicted scale. The paper does not name the scales in the abstract.", 0],
    ["ACTIVATION SPACE · LARGE INSTRUCT MODELS", "Internal activations of the LLM while it does the task. The organised geometry appears only in the large instruction-tuned models.", 1],
    ["scale A / scale B", "Contrastive directions of two scales that are correlated in human data. Their directions are aligned.", 1],
    ["unrelated scale", "The direction of a scale that does not correlate with the other two in people. It is not aligned with them.", 1],
    ["r = 0.68", "Correlation over 14 models between geometry strength and behavioural amplification, p = 0.008.", 2],
    ["AMPLIFICATION (1 = HUMAN LEVEL)", "How much stronger the cross-scale structure is than in people. 1.38–1.77 in activations, 0.53–1.53 in behaviour.", 3]
  ],
  asks: [
    ["What does amplification above 1 mean?", "Scales that are related in people are even more strongly related in what the model predicts. The model treats a person as more consistent than people are. This holds after correcting the human data for measurement noise."],
    ["What is readout attenuation?", "The paper's name for the gap between the two ranges. Inside, all models over-state the structure by a similar amount. In outputs they differ a lot. So models differ mainly in how the representation is turned into answers."],
    ["Could the probe create the amplification by itself?", "Partly, and they check it. A synthetic control with known structure shows a ridge probe alone gives about 1.3. After subtracting that baseline the adjusted slopes still predict behaviour, with r = 0.88."]
  ],
  gaps: "which scales, which layers, and how the contrast for a direction is built."
},

"149072": {
  plain: "Persona vectors are steering vectors for traits such as evil or sycophancy: a linear direction in the activations, taken as a difference of means. People use them on finished chat models. This paper asks when in pretraining such a direction appears. It extracts the vectors at many checkpoints of OLMo-3-7B. They exist after 0.22% of pretraining, and a vector from that point already steers the final instruct model.",
  beats: [
    "Top: two clouds of activations of the finished model. Each dot is one prompt. Violet: neutral prompts. Pink: prompts that bring out the trait, here \"evil\". The gold arrow from one cloud to the other is the persona vector. Bottom: a timeline of training, from step 0 on the left to the end of pretraining and the instruct model on the right. The gold marker is at the end, where such vectors are normally taken.",
    "The gold marker slides back to step 0. The two clouds fall into one and the arrow disappears: an untrained network does not separate the prompts. Then the marker moves a tiny step forward, to the mint tick at 0.22% of pretraining. The clouds are apart again and the arrow is back. The same extraction is repeated at every saved checkpoint.",
    "The marker runs to the end of training. The arrow stays and only turns a little: the vector keeps refining in geometry and in meaning, but the core is formed. The big number repeats the timing. The second claim is in the caption: a vector taken that early still steers the fully post-trained instruct model.",
    "Inside the frame: one model traced in detail, and a second one, trained with a different recipe, as a qualitative check. Outside: larger models, and what in the training data creates the direction."
  ],
  parts: [
    ["neutral prompts", "Activations on prompts without the trait. One group of the contrast.", 0],
    ["“evil” prompts", "Activations on prompts that elicit the trait. The paper compares several ways to elicit it.", 0],
    ["persona vector", "Mean activation of the trait group minus mean of the neutral group. Added to the residual stream it pushes outputs toward the trait.", 0],
    ["OLMO-3-7B CHECKPOINTS", "Saved states of an open 7B model during its pretraining. Open checkpoints make this study possible.", 0],
    ["STEP 0", "The randomly initialised network before any training.", 0],
    ["END OF PRETRAINING → INSTRUCT", "The finished base model, and after post-training the chat model that people steer.", 0],
    ["0.22% OF PRETRAINING", "The point by which the persona vectors have formed in OLMo-3.", 1],
    ["…THEN IT KEEPS REFINING", "After that point the direction still changes, geometrically and semantically, through the rest of pretraining.", 2]
  ],
  asks: [
    ["How can a vector from 0.22% steer the final model?", "It means the direction rotates little over the rest of pretraining and post-training. An early vector added to the late model still points at the trait. That stability is the main surprise."],
    ["Why does it form so early?", "The abstract does not explain it. It is the red line outside the frame: what in the data forms the vector is open."],
    ["What are the elicitation strategies?", "Different ways to make the model show the trait before the mean difference is taken. The abstract does not list them. All give working directions, and each brings out a different facet of the persona."]
  ],
  gaps: "which layer, how steering success is scored, and which traits besides evil and sycophancy."
},

"152124": {
  plain: "This is mostly a behavioural study, with an SAE analysis at the end. People tend to see patterns in random data; psychologists call it illusory pattern perception. The paper adapts three classic tests of it to LLMs and compares with human results. The models show the illusion more often than people do. SAE features of two kinds are then linked to the effect.",
  beats: [
    "Two groups of dots. Each dot is an event, and the events are unrelated by design. An arrow means \"this caused that\", as claimed by the reader. Left, humans: one arrow. Right, LLM: many pink arrows, a whole causal story. A toy drawing of one of the three tasks: building causal narratives from ambiguous events.",
    "Right side: a second task. Two groups, a large majority group and a small minority. Mint dots are members with a positive trait, pale dots are members without. The share of mint is the same in both groups. Still the LLM rates the majority as better (pink arrow). The majority has more positive examples in absolute number, and that count is mistaken for a relation.",
    "An SAE (the prism) reads an LLM activation. Two latents light up pink, with names from the paper: holistic frequency and analytic orientation. The abstract says features of these two kinds are linked to the illusions. It does not say they were ablated or steered.",
    "Inside the frame: three adapted psychology tasks with a human comparison. Outside: which models, how large the gap to humans is, and a causal test of the features. None of this is in the abstract."
  ],
  parts: [
    ["TOY EXAMPLE · UNRELATED EVENTS", "Events with no real connection, given as text. The task is to say whether and how they are related.", 0],
    ["HUMANS / LLM", "Human answers from the psychology experiments, and LLM answers to the adapted version of the same test.", 0],
    ["MAJORITY GROUP / MINORITY", "Two groups of different size, described by statements about their members. Also large and small organisations.", 1],
    ["SAME SHARE OF POSITIVE TRAITS (MINT)", "The rate of positive attributes is equal by design, so a fair judge rates both groups the same.", 1],
    ["LLM RATES THE MAJORITY BETTER", "The illusory correlation: frequent positive attributes get over-associated with the bigger group.", 1],
    ["SAE", "A sparse autoencoder on activations of the LLM. Which model and layer is not in the abstract.", 2],
    ["holistic frequency", "The paper's term: features about perceiving how frequent something is as a whole.", 2],
    ["analytic orientation", "The paper's term: features about an analysing, explaining mode of processing.", 2]
  ],
  asks: [
    ["Which classic experiment is the group task?", "Illusory correlation, a textbook result of social psychology. People read about a large and a small group with the same ratio of good to bad acts and still judge the large group better."],
    ["What exactly do the two feature names mean?", "The abstract does not define them. My reading: one family of features responds to overall frequency, the other to a reasoning style. When they are active, an illusion is more likely."],
    ["How is this interpretability?", "Only the last step is. And the link between features and behaviour is an association. Ablating a feature to see the illusion drop is listed as untested."]
  ],
  gaps: "which models, which SAEs and layers, what the third task is, and all effect sizes."
},

"152778": {
  plain: "This is about multimodal LLMs (image plus text), and it is fine-tuning for human alignment, not analysis of internals. Cognitive scientists collected millions of odd-one-out choices on object triplets and compressed them into an embedding with 66 named dimensions per object. The paper uses these dimensions to write a reason for each human choice and trains the model on choice plus reason.",
  beats: [
    "Top left: one triplet, cat, dog, spoon. A person picks the one that fits least, here spoon. Top right: from 4.70 million such choices, earlier work fitted an embedding where every object has a value on 66 interpretable dimensions. The bars in the middle show five of them with toy names. On the left the three images go into the multimodal LLM (MLLM). On the right is its output: a choice and a reason.",
    "The bars fill. For this triplet the dimension \"animal\" separates spoon from the other two most clearly, so it is marked most salient. From it a sentence is written: \"because it is not an animal\". The model is trained to output spoon and this sentence. Read the grey line under the bars: they are human data used to write the training target. They are not a layer inside the model.",
    "Top right, two mint arrows up. First: after training, the model's odd-one-out choices agree more with human choices. Second: its similarity structure matches human brain data better, measured with RSA on the Natural Scenes Dataset (NSD), an fMRI dataset that was not used for training. The abstract has no numbers.",
    "Inside the frame: odd-one-out triplets and one fMRI dataset. Outside: the size of the two gains, and other kinds of human judgement."
  ],
  parts: [
    ["TOY EXAMPLE · WHICH IS THE ODD ONE OUT?", "The odd-one-out task: three objects, pick the one least like the other two. Each choice tells which two objects a person sees as similar.", 0],
    ["66", "Number of dimensions of the behaviour-derived embedding. It is prior work, built from 4.70 million human choices.", 0],
    ["MLLM INPUT", "Three images given to the multimodal LLM that is being fine-tuned. The abstract does not name the model.", 0],
    ["HUMAN DIMENSIONS · 5 OF 66 · TOY LABELS", "Values of the objects on the human embedding dimensions. Computed outside the model. The five names are invented.", 0],
    ["most salient", "The dimension inferred to decide this triplet. It is turned into a written rationale.", 1],
    ["CHOICE + REASON", "The training target: the human choice plus a sentence that names the deciding dimension.", 1],
    ["AGREEMENT WITH HUMAN CHOICES", "How often the model picks the same odd one as people do.", 2],
    ["MATCH TO fMRI SIMILARITY PATTERNS (NSD)", "Searchlight RSA: correlate the model's image-similarity pattern with that of small groups of fMRI voxels, across the brain.", 2]
  ],
  asks: [
    ["How do you get 66 dimensions out of choices?", "Fit an embedding so that in every triplet the two objects people kept together are closer than the odd one. Force values to be sparse and non-negative. Then each dimension becomes readable, like animal-related or metallic."],
    ["Is this a concept bottleneck model?", "No, although the picture looks like one. The architecture of the model is unchanged. The dimensions enter only through the text of the rationale in the training data."],
    ["What is RSA?", "Representational similarity analysis. It compares two systems by which stimuli each treats as alike: build a similarity matrix over images for each system and correlate the two. No mapping between the spaces is needed."]
  ],
  gaps: "which MLLM, which model layer is compared with fMRI, and the size of both gains."
},

"154819": {
  plain: "This is a black-box test of vision-language models (VLMs), with no look at internals. The question: which objects in a photo matter for what the scene means? The method removes one object from the image, asks for a description again, and measures how much the meaning changed. The same edited images are shown to people. Then the object weights of people and models are compared.",
  beats: [
    "The grid is a toy photo. Each cell is an image region. The bright blob in the middle is a large object. The six red cells at the lower left are a person who was just edited out. The scene is described before and after the removal. The distance in meaning between the two descriptions is the weight of that object, its Counterfactual Semantic Saliency (CSS).",
    "Two more grids appear: the same scene, once for humans and once for VLMs. Both groups get the same original and edited images and describe them. The line on top is the size of the study: 307 scenes, 1,306 edited versions, and 16,289 valid human responses.",
    "The grids now show weight per object. Middle, mint, humans: the person is brightest. Right, pink, VLMs: the large central object is brightest and the person is weak. The captions under the grids say the same: people, and size + centre. The maps are a toy picture of the reported biases.",
    "Inside the frame: natural scenes and black-box VLMs. Outside: which VLMs, because the abstract names none, and other kinds of images or video."
  ],
  parts: [
    ["TOY SCENE · ONE OBJECT REMOVED", "A stand-in for a natural photo and its counterfactual version, where one object is edited out and the rest is kept.", 0],
    ["the person is gone", "The removed object in this example. In the study each edited version lacks one object.", 0],
    ["WEIGHT FOR HUMANS", "How much human descriptions change when each object is removed. From a psychophysics experiment.", 1],
    ["WEIGHT FOR VLMS", "The same measure for a model: describe original and edited image, compare the descriptions.", 1],
    ["307 SCENES · 1,306 EDITED VERSIONS · 16,289 HUMAN RESPONSES", "The dataset: complex natural scenes, their counterfactual variants, and the human baseline.", 1],
    ["people", "Humans rely on the people in a scene more than the models do.", 2],
    ["size + centre", "Models over-rely on large objects, on objects in the image centre, and on visually salient objects.", 2]
  ],
  asks: [
    ["How is this different from a saliency map like Grad-CAM?", "Grad-CAM needs gradients, so it needs the weights, and it marks pixels. CSS needs only inputs and outputs, so it works on closed models. It scores whole objects by intervention: remove one and see what changes."],
    ["How is the shift in meaning measured?", "The abstract only says semantic shift. A natural choice is the distance between text embeddings of the two descriptions, but that is my guess."],
    ["What do I take from the result?", "VLM descriptions depend on big, central, eye-catching objects more than human ones, and on people less. A model's size bias is the main factor that explains how far it is from humans."]
  ],
  gaps: "which VLMs, how the semantic shift is computed, and how objects are removed from the images."
},

"155125": {
  plain: "Moral Foundations Theory (MFT) from psychology says moral judgement rests on a few foundations, such as care, fairness, loyalty, authority and purity. This paper asks whether LLMs hold these as separate internal concepts. It uses three familiar tools on 14 models: geometry of activations per layer, pretrained SAEs on the residual stream, and steering with dense vectors and with SAE features.",
  beats: [
    "Each dot is the activation of one text. First all dots are mixed. Then they sort into three clouds by the moral foundation the text is about: care, fairness, authority. The paper reports that the models distinguish the foundations and that the layout agrees with human judgements. Three clouds and their places are a toy drawing.",
    "Right: a pretrained SAE reads the residual stream. Two latents light up, one that fires on care texts and one on authority texts. Left: the gold arrow labelled steer: care is a dense vector that points to the care cloud. These are the two handles for intervention: one SAE feature, or one dense direction.",
    "The steering is applied. The fairness and authority clouds move toward care, and the care feature in the SAE turns gold. The label on top gives the measured effect: the model's outputs shift toward care-related judgements. The abstract calls the shifts predictable and gives no size.",
    "Inside the frame: four model families from 7B to 70B, base and instruction-tuned. Outside: effect sizes, and moral frameworks other than MFT."
  ],
  parts: [
    ["ACTIVATIONS · TOY LABELS", "Hidden states of the LLM on texts about moral foundations. Which layer is analysed is not in the abstract; the paper goes layer by layer.", 0],
    ["care / fairness / authority", "Three of the moral foundations of MFT. Each cloud holds the texts about one of them.", 0],
    ["PRETRAINED SAE", "An existing public SAE for the model. Nothing is trained for this paper.", 1],
    ["residual", "The residual stream activation that the SAE takes as input.", 1],
    ["care feature / authority feature", "SAE latents with a clear semantic link to one foundation.", 1],
    ["steer: care", "A dense MFT vector for care, added to the activations during generation.", 1],
    ["OUTPUT MOVES TOWARD “CARE”", "Steering with the dense vector or with the sparse feature shifts foundation-relevant behaviour in the expected direction.", 2]
  ],
  asks: [
    ["Does this structure come from instruction tuning?", "No. The abstract says the moral geometry emerges from pretraining, and post-training rewires it selectively. Base and instruction-tuned models were both studied."],
    ["Dense vector or SAE feature: which steers better?", "The abstract does not rank them. Both give predictable shifts. The SAE features link to single foundations, which the authors read as partly disentangled mechanisms inside shared representations."],
    ["What is \"moral mimicry\"?", "The worry that a model only copies moral wording, with no structure behind it. Separate regions, matching features, and steering that changes behaviour are the evidence against pure mimicry."]
  ],
  gaps: "which layers and SAEs, how outputs are scored for each foundation, and effect sizes."
},

"149262": {
  plain: "You want one SAE dictionary that works for several models, so that a feature means the same in model A and model B. Earlier work trains one SAE per model and aligns the features afterwards, and that reconstructs poorly across models. The Gated Bottleneck SAE (GB-SAE) takes activations from several models and splits each into a shared part, in one common dictionary, and a private part, in a small dictionary per model.",
  beats: [
    "Left: two models with different architectures. Their activations go, one model at a time, into one SAE (the prism). The dots on the right are its latents in three groups: shared latents in the middle, private latents for model A on top, private latents for model B at the bottom. Model A lights the middle and the top. Model B lights the middle and the bottom.",
    "Both models are on. Mint in the middle: latents used by both, the shared dictionary. Violet and blue: the private parts. The gold label is the mechanism: a learned gate makes the shared and the private dictionary compete to explain each activation. What the models have in common should land in the shared part, what is specific to one model in its private part.",
    "Red crosses on the private latents: they are dropped. The shared latents stay lit. The claim under them: the shared code alone transfers across architectures and does well on downstream tasks, better than alignment-based baselines. No number is given.",
    "Inside the frame: several foundation models that the abstract does not name. Outside: how many models can share one dictionary, and every effect size."
  ],
  parts: [
    ["MODEL A / MODEL B", "Two pretrained foundation models, of the same or of different architecture. The abstract does not say which, or whether they are LLMs or vision models.", 0],
    ["DIFFERENT ARCHITECTURES", "The heterogeneous case: the two models do not share a basis, a width or a design.", 0],
    ["GB-SAE", "Gated Bottleneck Sparse Autoencoder: one sparse dictionary model trained on the activations of all the models together.", 0],
    ["SHARED DICTIONARY", "Latents that are model-agnostic: one semantic dictionary used to encode every model.", 0],
    ["private · model A", "A small residual dictionary for what only this model has, its own inductive biases.", 0],
    ["GATE: SHARED OR PRIVATE?", "A learnable gating mechanism that decides how much of an activation each dictionary explains, and so makes them compete.", 1],
    ["DROP THE PRIVATE PARTS: THE SHARED CODE STILL TRANSFERS", "The reuse test: keep only the shared latents and use them across models and for downstream tasks.", 2]
  ],
  asks: [
    ["How is this different from a crosscoder?", "The goal is close: one dictionary over several models. In a crosscoder you read shared or exclusive from decoder norms after training. Here the split is built into the architecture with a gate. The abstract does not compare the two."],
    ["How can models of different width feed one SAE?", "The abstract does not say. There must be some input and output map per model, because hidden sizes differ. The film draws one beam to keep it simple."],
    ["Why not just align two normal SAEs?", "Alignment assumes that every feature of model A has a partner in model B. Model-specific parts have none, and they spoil the match. Giving them their own private dictionary keeps the shared one clean."]
  ],
  gaps: "which models and layers, how the gate is computed, and all reconstruction and transfer scores."
},

"149923": {
  plain: "The model here is an image diffusion model, not an LLM. Its denoiser is a U-Net, and the activation at the narrow middle of the U-Net, called h-space, is known to carry semantics such as smile or age. An SAE trained there gives latents without names. CASL adds a supervised step: with labelled images it learns which few latents belong to each concept, and it tests the result by steering.",
  beats: [
    "The beam on the left is the h-space activation of the frozen U-Net during denoising. The prism is an SAE trained on such activations. Five latents fire for this image, drawn violet with question marks: the SAE was trained without labels, so no latent is tied to a named concept.",
    "The gold label is the new step: CONCEPT → FEW LATENTS. With images labelled for a concept, here the toy concept \"smile\", a light linear map is trained on the SAE latents. It selects a small set of latents for that concept. Two gold latents are drawn. Together they give the concept axis that is used in the next beat.",
    "Two toy face maps show which pixels changed after an intervention. Left, CASL-Steer: the activation is shifted along the concept axis during generation, and only the mouth region changes (mint). Right, an existing activation-space editing method: the mouth changes, and many other regions too (pink). The paper scores this with its Editing Precision Ratio. No values are in the abstract.",
    "Inside the frame: unconditional U-Net diffusion models on four image datasets (faces, churches, dogs). Outside: text-to-image models, and architectures without a U-Net."
  ],
  parts: [
    ["U-Net h-space", "The bottleneck activation of the denoising U-Net: the deepest, most compressed feature map. It plays the role of your residual stream here.", 0],
    ["SAE ON A FROZEN DIFFUSION U-NET", "A sparse autoencoder trained on h-space activations. The diffusion model itself is not changed.", 0],
    ["?", "An unsupervised SAE latent. It may be clean, but nothing says which concept it stands for.", 0],
    ["CONCEPT → FEW LATENTS", "CASL (Concept-Aligned Sparse Latents): a lightweight linear mapping that ties each labelled concept to a few SAE dimensions.", 1],
    ["“smile” (TOY)", "An example concept. The datasets have such attribute labels; this one is chosen for the picture.", 1],
    ["CASL-STEER", "Shift the activation along the learned concept axis and generate. Used as a causal test, not as an editing product.", 2],
    ["ACTIVATION-SPACE EDIT", "Baseline: existing methods that move a dense direction in h-space with no SAE in between.", 2],
    ["WHAT CHANGED", "Difference between the image with and without the intervention. Fewer changed regions outside the concept means a more precise effect.", 2]
  ],
  asks: [
    ["Why unconditional diffusion models?", "They have no text prompt. In a text-to-image model the prompt already carries concepts and mixes with the activations. Without it, the authors say, h-space has a stable and unconfounded semantic structure."],
    ["How is this different from a probe on SAE latents?", "It is close to one. The linear map is a sparse probe from latents to a concept. The addition is the causal step: shift along the found axis and check that the image changes in this concept and in nothing else."],
    ["What is the Editing Precision Ratio?", "A metric from this paper. It combines two things: did the target concept change, and did unrelated attributes stay the same. The formula is not in the abstract."]
  ],
  gaps: "which diffusion model, at which denoising steps the SAE reads, and all EPR values."
}

});

RUSH.context({

"150508": {
  plain: "An SAE or transcoder is trained on activations from one data distribution. What happens when you use it on other data, for example on code after training on prose? This paper shows that under such a shift the model uses a different, rotated subspace of its activation space, and the dictionary no longer lines up with it. The fix, GAE, rotates the dictionary onto the new subspace from unlabeled activations, with no gradient training.",
  beats: [
    "The dot cloud is the model's activations. It is flat: most variance lies in a few directions, the active subspace. The long arrow is the SAE dictionary, drawn as one line for the subspace its features span. First the data is in-distribution and the arrow runs along the cloud. Then the label switches to OUT-OF-DISTRIBUTION DATA: the cloud turns, the arrow stays and goes pink. The bar on the right, causal faithfulness, drops.",
    "The dashed line marks the new long axis of the cloud. The gold arc between it and the dictionary arrow is the faithfulness gap: a geometric distance between the dictionary trained on the old data and the subspace that is active on the new data. It can be computed from unlabeled OOD activations. The paper shows that this distance controls how much faithfulness is lost.",
    "The arrow rotates onto the cloud and turns mint. That is GAE: realign the dictionary with the OOD-active subspace and keep the structure between the features. The bar goes back up. The label gives the comparison: equal to or better than baselines that train the explainer again. Bar heights are schematic.",
    "Inside the frame: SAEs and transcoders, adapted with unlabeled activations. Outside: which models and shifts were used, and very large shifts, where the proved bound grows quadratically."
  ],
  parts: [
    ["ACTIVE SUBSPACE OF THE MODEL", "The directions of activation space that carry variance on the current data. Estimated from activations only, no labels.", 0],
    ["SAE dictionary", "The decoder directions of a trained SAE or transcoder. One arrow stands for the subspace they cover.", 0],
    ["IN-DISTRIBUTION DATA / OUT-OF-DISTRIBUTION DATA", "ID: data like the data the explainer was trained on. OOD: different data that it is now applied to.", 0],
    ["CAUSAL FAITHFULNESS", "How well the explainer stands in for the real activations when you intervene, for example by splicing its reconstruction into the model. The exact metric is not in the abstract.", 0],
    ["faithfulness gap", "The paper's term: a geometric distance between the ID dictionary and the OOD-active subspace.", 1],
    ["MATCHES OR BEATS TRAINED BASELINES", "The empirical claim: GAE is as faithful as, or more faithful than, methods that update the explainer with gradients.", 2]
  ],
  asks: [
    ["Why does the active subspace rotate?", "Activations do not use all directions equally. Each type of input uses some directions strongly and others not at all. New data uses a different set, so the high-variance subspace turns, and features fitted to the old set miss part of the signal."],
    ["How can it adapt without gradients?", "The abstract only says: unlabeled OOD activations, no gradient updates. My reading: a rotation computed in closed form from covariance statistics, like a Procrustes fit. The bound is stated in terms of the second-moment shift, which fits this."],
    ["Do features keep their meaning after the rotation?", "That is the claim: the original feature structure is preserved. The abstract reports no check of the feature labels after adaptation. I would run autointerp before and after."]
  ],
  gaps: "which models and shifts, how the active subspace is estimated, and all numbers."
},

"150856": {
  plain: "This is about features of vision models, not LLMs. A neuron or SAE latent is called polysemantic when it fires for unrelated things. The usual check is to look at the top-activating examples, and that shows only the strongest meaning. PFAD fits the activation of one feature over the whole dataset with a few affine pieces, each on its own subset of the data, and names each piece by retrieval in a CLIP-like embedding space.",
  beats: [
    "A scatter plot, schematic. Each dot is one image. Up: how strongly one feature fires on it. Across: where the image lies in a vision-language embedding space, reduced to one axis for the drawing. The gold band on top holds the top-activating examples, and they all show dogs. Under the band is a second group of dots with a different slope. Nobody looks at those.",
    "Two straight lines are fitted. The mint line covers the right group: piece 1. The blue line covers the left group: piece 2. Each piece is an affine function of the embedding, a direction plus an offset, and a router sends each image to exactly one piece. The direction of a piece lies in the vision-language space, so the nearest texts and images give it a name: \"dogs\" and \"brown fur\". Toy labels.",
    "A third, faint line appears next to piece 1 and gets a red cross. It describes the same thing as piece 1, so it is redundant and is not counted. On the right is the score: Effective Decomposition Rank (EDR), the number of active, non-redundant pieces. Here it is 2. A feature with one meaning would get 1.",
    "Inside the frame: synthetic mixtures where the true pieces are known, and real vision features. Outside: features of language models, and any number, since the abstract has none."
  ],
  parts: [
    ["ONE FEATURE'S ACTIVATION", "A scalar unit of a vision model, a neuron or an SAE latent, evaluated on every image of a dataset.", 0],
    ["POSITION IN A VISION-LANGUAGE EMBEDDING SPACE", "Each image is represented by its embedding in a space shared by images and text, such as CLIP's. One axis here, many dimensions in reality.", 0],
    ["TOP-ACTIVATING EXAMPLES: “dogs”", "The usual evidence for what a feature means: the few inputs with the highest activation.", 0],
    ["never inspected ↓", "All inputs with a lower activation. A second meaning can hide here.", 0],
    ["piece 1 → “dogs”", "One affine expert of the fit, named by the texts and images closest to its direction.", 1],
    ["piece 2 → “brown fur”", "A second expert on another subset of the data: a second function of the same feature.", 1],
    ["redundant piece: not counted", "A piece that repeats the meaning of another. EDR is built to ignore such duplicates.", 2],
    ["EFFECTIVE DECOMPOSITION RANK", "The paper's measure of polysemanticity: how many distinct semantic components are needed to explain the feature.", 2]
  ],
  asks: [
    ["What is a hard-routed mixture of affine experts?", "A piecewise-linear model. A router sends each input to exactly one expert. Each expert computes w times x plus b on the embedding x. Hard means there is no blending. Together the experts fit the scalar feature."],
    ["Why a vision-language space?", "Because directions there can be read. Images and texts share coordinates, so for the weight vector of each piece you can retrieve the closest captions and images and get a name."],
    ["Is this not the same as looking at lower activation bins?", "Bins cut by activation strength. A second meaning can sit at any strength and mix with the first inside a bin. PFAD cuts by function: which inputs follow which linear rule."]
  ],
  gaps: "which vision models and features, how the number of pieces is chosen, and all numbers."
},

"151133": {
  plain: "The model is a multimodal LLM (image plus text), and the SAE is on its visual activations. A normal SAE gives a flat list of features with no grouping. This paper trains a second SAE whose training data is the decoder matrix of the first: every level-1 feature direction is one data point. The level-2 latents are then groups of level-1 features, \"concepts of concepts\".",
  beats: [
    "The beam is a visual activation of the multimodal LLM. The prism is a normal SAE, level 1. Three latents fire, with toy names: fur, whisker, wheel. They form a flat list. Nothing in the SAE says that fur and whisker have something in common and wheel does not.",
    "A second prism appears: SAE level 2. Look at its input label: level-1 decoder vectors. The gold dots that fly over are not activations. They are the decoder directions of fur and whisker, the vectors that the first SAE uses to rebuild the activation. For both, the level-2 latent \"animal\" fires. Then the direction of wheel goes in, and \"vehicle\" fires.",
    "The level-2 latent animal turns gold, and gold arcs run back to its members fur and whisker in level 1. This is group steering: you change all features of one concept group at once, and the model's output about the image changes. The grey line gives the other result: the hierarchy is more coherent than in SAE baselines. No numbers.",
    "Inside the frame: three multimodal LLMs. Outside: more than two levels, and text-only models."
  ],
  parts: [
    ["MLLM visual activation", "An internal activation of the multimodal LLM on image input. Which layer and which token positions is not in the abstract.", 0],
    ["SAE LEVEL 1 · TOY LABELS", "An ordinary SAE trained on those activations. Its latents are low-level visual features. The names are invented.", 0],
    ["fur / whisker / wheel", "Three level-1 latents. Each has a decoder vector: its direction in activation space.", 0],
    ["level-1 decoder vectors", "The rows of the first SAE's decoder matrix. They are the whole training set of the second SAE, one vector per feature.", 1],
    ["SAE LEVEL 2", "A second SAE trained on those vectors. This cascade is the CSAE (cascaded sparse autoencoder).", 1],
    ["animal / vehicle", "Level-2 latents. Each one fires for a set of level-1 directions, so it defines a concept group.", 1],
    ["STEER THE GROUP", "Intervene on all level-1 features that belong to one level-2 concept, and observe the change in the MLLM output.", 2],
    ["HIERARCHY MORE COHERENT THAN SAE BASELINES", "The interpretability result, measured as hierarchical concept coherence. The abstract gives no values.", 2]
  ],
  asks: [
    ["Why train on decoder weights and not on activations?", "The dataset is small and clean: one vector per level-1 feature. Features with similar directions share level-2 latents. A second SAE stacked on the sparse codes would have to learn through a bottleneck, which the paper names as a drawback."],
    ["How is this different from Matryoshka SAEs?", "A Matryoshka SAE nests dictionaries: the first latents alone must reconstruct well, so small and large dictionaries share a prefix. The paper calls this coupling a drawback. Here the two levels are separate SAEs with separate inputs."],
    ["Can I try this on an LLM SAE?", "Yes, it needs only a decoder matrix. Take a public SAE, train a small SAE on its decoder rows, and read which features each new latent groups. The paper itself tests only visual features."]
  ],
  gaps: "which layer and token positions, the two dictionary sizes, and all coherence and steering scores."
},

"151172": {
  plain: "The model is a vision model, not an LLM. It gives one embedding per image patch and one for the whole image. An SAE on patches finds local parts, an SAE on the image embedding finds global concepts, and the two lists are not linked. LG-SAE trains both together with a sparse learned map between them. Every global concept then comes with the few local parts that support it, and with their place in the image.",
  beats: [
    "Left: the image cut into patches, a toy dog with its body in the middle and an ear at the top left. Middle column: latents of an SAE on patch embeddings: fur, ear, paw, grass. Right column: latents of an SAE on the whole-image embedding: dog, outdoor. The pink question mark is the gap: nothing says which parts make up which concept.",
    "Lines appear between the columns: fur, ear and paw connect to dog, and grass connects to outdoor. This is the compositional bridge, a sparse map that is learned together with the two SAEs. Each global latent gets only a few lines. The result is a small graph that you can read.",
    "The dog concept and its three parts light up mint. On the left, the patch grid lights where a part is active: first the patches of the ear, then the patches of the fur. So the explanation of \"dog\" is a list of parts, and each part points at its patches. The grey line: downstream accuracy is kept. No numbers.",
    "Inside the frame: vision models with patch and image embeddings. Outside: which models and how accurate, and other data such as video or language. A user study checked the explanations."
  ],
  parts: [
    ["IMAGE PATCHES · TOY EXAMPLE", "The input image as a grid of patches. A vision transformer outputs one embedding per patch. The picture is invented.", 0],
    ["PATCH-LEVEL SAE", "The local half of LG-SAE: sparse latents over patch embeddings. They are spatially grounded, because each patch has a position.", 0],
    ["IMAGE-LEVEL SAE", "The global half: sparse latents over the single embedding of the whole image.", 0],
    ["fur / ear / paw / grass", "Toy names for local latents: parts and textures that occupy a few patches.", 0],
    ["dog / outdoor", "Toy names for global latents: concepts about the whole image.", 0],
    ["COMPOSITIONAL BRIDGE", "The learned sparse connection from local to global latents. It is the new element of the paper.", 1],
    ["WHERE “ear” IS", "Activation map of one local latent over the patches. This is the spatial grounding of the explanation.", 2],
    ["DOWNSTREAM ACCURACY KEPT · NO NUMBERS IN ABSTRACT", "The claim that grounding does not cost task accuracy when the latents are used, for example in a concept bottleneck model.", 2]
  ],
  asks: [
    ["Where do patch and image embeddings come from?", "From the same vision encoder. It outputs one token per image patch plus one summary vector for the image, such as a CLS token. The abstract does not name the model."],
    ["How is this different from an attribution graph?", "An attribution graph follows one input through the layers of a model. This graph links two SAEs at two scales, local and global, and it is learned once for all images: a part-of map, not a trace of a computation."],
    ["What can I do with the graph?", "The paper lists four uses: find local-global relations, build a concept bottleneck model with two scales, name concepts together with their location, and steer the model by editing a concept only in some patches."]
  ],
  gaps: "which vision models, the form of the bridge and its loss, and all numbers."
},

"151722": {
  plain: "A theory paper about embeddings, with a check on one LLM. It is known that language representations encode is-a hierarchies (animal, then dog) in their geometry. Is there a special mechanism for that? The paper says no. Words that are close in the taxonomy occur together more often, and from this alone the top eigenvectors of the embedding Gram matrix must split the tree branch by branch, from coarse to fine.",
  beats: [
    "A small is-a tree: thing at the top, animal and plant below it, then dog, cat, tree, rose. The gold path from dog over animal to cat shows two words that are close in the tree. The gold line on top is the one assumption of the paper: words near each other in this tree appear together in text more often. The authors verify it with WordNet, a hand-built database of such relations.",
    "On the right a cloud of points appears: word embeddings, one point per word, in four shades for the four leaf groups. They are still mixed. The embeddings are word2vec, which is trained on co-occurrence only. The object studied is their Gram matrix: the table of all dot products between words. The paper derives its eigenvectors from the tree.",
    "The cloud is now drawn in the coordinates of the top eigenvectors. Along the mint axis, eigenvector 1, the words split into animal on one side and plant on the other. Along the gold axis, the next eigenvectors, each side splits again: dog from cat, tree from rose. Large eigenvalues carry the coarse branches, smaller ones the fine branches. This order is proved and then measured.",
    "Inside the frame: word2vec on many WordNet subtrees, and the unembedding matrix of Gemma 2B. Outside: hidden layers of LLMs, and relations other than is-a."
  ],
  parts: [
    ["IS-A TREE · TOY EXAMPLE", "A hypernym tree: every word is a special case of its parent. The real trees are subtrees sampled from WordNet.", 0],
    ["near in tree → often together", "The starting assumption, checked on data: co-occurrence gets weaker as the distance in the tree grows.", 0],
    ["WORD EMBEDDINGS", "Static vectors, one per word: word2vec, and for the LLM test the rows of Gemma 2B's unembedding matrix.", 1],
    ["eigenvector 1: animal | plant", "The leading eigenvector of the Gram matrix. Its sign separates the two broadest branches.", 2],
    ["next: dog | cat, tree | rose", "The following eigenvectors. They separate the sub-branches inside each broad branch.", 2]
  ],
  asks: [
    ["Why does co-occurrence give this order?", "The Gram matrix takes over the block structure of co-occurrence: big blocks for branches, smaller blocks inside them. For such nested matrices the top eigenvector separates the big blocks and later ones separate blocks inside blocks."],
    ["What does this say about LLMs?", "The same spectral pattern shows in the unembeddings of Gemma 2B. So finding a hierarchy in a model's geometry is not evidence of a mechanism built for hierarchy. Pairwise word statistics are enough to produce it."],
    ["How is this different from probing for hierarchy?", "A probe shows that the hierarchy can be read out. This paper explains why it is there, and predicts in which eigenvector each split appears. No probe is trained."]
  ],
  gaps: "the exact conditions on the co-occurrence kernel, and how close the Gemma match is in numbers."
},

"151861": {
  plain: "The model is a vision-language model of the CLIP type, not an LLM. Concept decomposition writes an image embedding as a weighted sum of named concepts. Earlier methods solve this separately for every image, so two similar images can get very different concept lists. GRACE learns one decomposition for the whole embedding space, with a training loss that keeps the geometric relations between samples.",
  beats: [
    "Left: the embedding space of the VLM with three tight groups of dots, three sets of similar images. The arrow in the middle is the decomposition into concepts. Right: the same samples in concept space, where each coordinate is the weight of one concept. With a fit per instance, the three groups smear into one pink cloud. Images that were neighbours are not neighbours any more.",
    "Gold arcs link each group on the left with its counterpart on the right. In concept space the three groups now have the same arrangement as in the embedding space. This is the GRACE objective: one decomposition trained at the level of the feature space, with a term that preserves the relations between different samples. The label turns mint.",
    "Two mint axes are drawn in concept space, with the toy names \"striped\" and \"outdoor\". Each axis is one concept, so the position of a sample reads as a list of concept weights. The paper reports that the decompositions agree with human perception and stay faithful across image and video tasks. The grey line: no numbers.",
    "Inside the frame: image and video benchmarks. Outside: which VLMs, and how much task performance is lost. The abstract says most of it is kept."
  ],
  parts: [
    ["VLM EMBEDDING SPACE · 3 TOY IMAGE SETS", "Output embeddings of a vision-language model. Each dot is one image; a group is a set of similar images.", 0],
    ["decompose", "Map an embedding to weights over concepts, so that it can be read as \"this much of concept A, this much of B\".", 0],
    ["CONCEPT SPACE", "The space of concept weights. One coordinate per concept.", 0],
    ["PER-INSTANCE FIT: RELATIONS LOST", "Earlier methods optimise the concept weights for each embedding alone. Nothing keeps similar inputs similar.", 0],
    ["SAME GEOMETRY AS THE EMBEDDINGS", "The effect of the GRACE loss: relations between samples in concept space mirror those in the embedding space.", 1],
    ["“striped” · TOY", "A made-up concept axis. The real concept vocabulary is not described in the abstract.", 2],
    ["IMAGE + VIDEO BENCHMARKS · NO NUMBERS IN ABSTRACT", "Where GRACE was validated. All results are stated in words only.", 2]
  ],
  asks: [
    ["How is this different from an SAE on CLIP embeddings?", "Both write an embedding as a sum of directions. An SAE finds directions and you name them later. Concept decomposition aims at concepts a human would name. GRACE adds the loss on relations between samples. Where its concepts come from is not in the abstract."],
    ["Why does a per-image fit lose the relations?", "Each image gets its own optimisation. A small difference in the embedding can change which concepts are picked. Nothing ties the solution for one image to the solution for its neighbour."],
    ["What does \"preserving most performance\" mean?", "The VLM is then used through its concept representation, for example for classification or retrieval. The scores drop a little against the raw embeddings. The abstract does not say how much."]
  ],
  gaps: "which VLMs, where the concept vocabulary comes from, the exact loss, and all numbers."
},

"151958": {
  plain: "The model is an image generator, but not a diffusion model. A next-scale visual autoregressive (VAR) model is a transformer that produces an image as a series of token maps: first a tiny one, then larger and larger ones, each conditioned on the earlier ones. This paper locates where a concept, such as an object class, first appears inside such a model, along three coordinates: layer, scale and position.",
  beats: [
    "Four grids from left to right: the token maps of one generation. Scale 1 is a single token for the whole image, scale 2 has four, and so on. An arrow means: this scale is predicted from all coarser ones. The bright blob that gets sharper is the object. The question: at which scale does the concept of the object enter?",
    "Each grid flashes gold in turn: the search covers all scales and all positions in them. On the right, the stack of bars is the layers of the transformer. A gold bar runs through them and one stays mint. So a site is a triple of layer, scale and position. The prompts come from LoCoBench, a dataset of 10 categories built so that the context does not bias the result.",
    "Scale 2 gets a new label: CONCEPT ENTERS HERE. One of its four cells was mint, the localized site, and is now cut out in red: an intervention at that site only. The later scales go dim. The gold label says what happened: erase at one site and the concept does not appear in the finer scales. Scale and cell are a toy choice.",
    "Inside the frame: three next-scale models for images and video, on LoCoBench. Outside: diffusion models, and concepts outside the 10 categories. The abstract has no numbers."
  ],
  parts: [
    ["NEXT-SCALE GENERATION · COARSE → FINE · TOY EXAMPLE", "How a VAR model builds an image: a sequence of token maps with growing resolution. Four scales are drawn.", 0],
    ["SCALE 1, 2, 3, 4", "The token map at each resolution step. Scale takes the place that the denoising step has in diffusion.", 0],
    ["LAYER", "The transformer layers of the model. The second coordinate of a site.", 1],
    ["CONCEPT ENTERS HERE · TOY", "A localized site: the layer, scale and position where the concept first becomes present, found with the LoCo framework.", 2],
    ["ERASE AT ONE SITE → CONCEPT GONE DOWNSTREAM", "The causal test and the first application: intervene only at the found site, and the concept is missing from the final image.", 2]
  ],
  asks: [
    ["How is a VAR model different from diffusion?", "Diffusion starts from noise at full resolution and denoises it in steps. A VAR model is a transformer like an LLM, but its sequence is ordered by resolution: all tokens of a coarse map, then all tokens of the next finer map."],
    ["How is the site found?", "The abstract says probing over layer, scale and position, and that the found positions are causally related to the concept. It gives no detail on the probe or on the intervention."],
    ["What is it used for?", "Three things: erase a concept, personalise a model on a new subject, and inject a concept as an attack. The edit touches only the found sites, so it costs less compute and harms other outputs less."]
  ],
  gaps: "the probing method, which layers and scales are found, and all numbers."
},

"153223": {
  plain: "The model is a CLIP-type vision-language model: images and texts are mapped into one joint embedding space. People train one SAE on that space and assume that a concept, say dog, has one direction whether it comes from a photo or from a caption. The paper shows it does not: the image direction and the text direction of the same concept differ. That is why one concept activates different latents for images and for text.",
  beats: [
    "One SAE (the prism) on the joint embedding. First the input is the embedding of a dog photo, and the latent labelled image fires. Then the input is the embedding of the word \"dog\", and a different latent, labelled text, fires. Same concept, two latents. The pink label names it: modality split.",
    "Left: two arrows in the joint embedding space. Violet is the direction of the concept dog as it appears in image embeddings. Blue is its direction in text embeddings. The pink arc marks the angle between them: not parallel. The paper calls this cross-modal feature heterogeneity. An SAE latent has one decoder direction, so two directions need two latents.",
    "The fix is in the mint label: train one SAE per modality, so that each keeps the geometry of its own data, and match corresponding features afterwards (gold arc, matched post hoc). Both latents turn mint: they now count as one concept. The film keeps one prism to stay small. The grey line lists what improves.",
    "Inside the frame: joint embeddings of images and text. Outside: which models, the size of the gains, and other modalities such as audio or video."
  ],
  parts: [
    ["ONE SHARED SAE ON A JOINT EMBEDDING", "The usual setup: a single SAE trained on image embeddings and text embeddings of a vision-language model together.", 0],
    ["image of a dog · TOY", "The input embedding. It comes from the image encoder for a photo, or from the text encoder for a word or caption.", 0],
    ["image / text", "Two different latents of the same SAE. Each fires for the concept in one modality only.", 0],
    ["MODALITY SPLIT", "The known symptom: a shared concept activates different latents depending on the modality.", 0],
    ["JOINT EMBEDDING SPACE", "The common output space of the image encoder and the text encoder, where matching pairs are trained to be close.", 1],
    ["“dog” in images", "The feature direction for the concept, estimated from image embeddings only. The second arrow is the same for text.", 1],
    ["not parallel", "Cross-modal feature heterogeneity: the two directions of one concept are different. The paper identifies it as a key driver of the split.", 1],
    ["matched post hoc", "After training one SAE per modality, corresponding features are aligned in a separate step.", 2]
  ],
  asks: [
    ["Why are the directions different at all?", "CLIP-type spaces have a known modality gap: image and text embeddings lie in separate regions, even for matching pairs. The training loss only asks that matching pairs are closer than others. Linking the gap to this result is my reading."],
    ["Why not force both modalities onto the same latents?", "That aligns activations, not directions. The abstract says this is not enough: the feature mismatch underneath stays, because one decoder direction cannot fit two different directions well."],
    ["How are features matched after training?", "The abstract only says post hoc alignment of corresponding features. Paired image and caption data would allow matching by co-activation, but that is my guess."]
  ],
  gaps: "which models, how the post hoc matching works, and all numbers."
}

});
