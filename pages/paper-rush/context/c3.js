"use strict";
/* Group 3: the words beside the films of scenes/g3.js. See SCENES.md, "The words beside the film". */
RUSH.context({

"151650": {
  plain: "An attention pattern tells you where a head looks. It does not tell you how much the target token's state really depends on the source. This paper measures that with transfer entropy, a number from information theory, computed on hidden states. It does this for a vision-language model (LLaVA), for CLIP and for four text models, and then uses the number to choose what to prune.",
  beats: [
    "The glass slabs are layers of LLaVA-1.5-7B, bottom to top. The columns are tokens: three image tokens (\"img\") and the question \"what is it\". In LLaVA an image is cut into patches, a CLIP vision encoder turns them into vectors, and these enter the LLM as extra tokens. The gold arc is one attention weight from an image token to \"it\". It shows where the head looks, nothing more.",
    "Now the gold arc is gone and mint arcs go from image columns to text columns, one per layer. Each arc is a transfer entropy value: how much the state of the image token helps to predict the next state of the text token. Thicker means more. The arcs get thicker towards the top. The exact pairs drawn are a schematic.",
    "The plot on the right: left to right is layer, up is transfer entropy from vision tokens to text tokens. It rises with depth, so in LLaVA the image is mixed into the text mostly in the upper layers. The curve is a drawing. Below it: choosing which layers, tokens or heads to remove by transfer entropy hurts less than choosing by attention or saliency, for the same amount removed.",
    "Inside the frame are the six models that were analysed. Outside: how big the pruning gain is, and how exact the estimate is when the states have thousands of dimensions. The abstract gives neither."
  ],
  parts: [
    ["LLaVA-1.5-7B", "A vision-language model: a CLIP image encoder feeds image tokens into a 7B LLM. The first model the paper analyses.", 0],
    ["img", "One image patch after the vision encoder, placed in the LLM's sequence like a word token. Real prompts have hundreds of them; three are drawn.", 0],
    ["attention weight", "One entry of one head's attention pattern. The baseline the paper argues against: it shows where probability mass goes, not influence.", 0],
    ["vision→text TE", "Transfer entropy from image-token states to text-token states. Computed from hidden states over many inputs with the paper's estimator.", 1],
    ["VISION→TEXT TE", "The same quantity, summed up per layer and plotted against depth.", 2],
    ["TE-GUIDED PRUNING BEATS ATTENTION AND SALIENCY", "Use transfer entropy to choose which layers, tokens or heads to remove. Task scores stay higher than with the two older criteria.", 2],
    ["SAME BUDGET", "All pruning methods remove the same number of layers, tokens or heads. Only the ranking differs.", 2]
  ],
  asks: [
    ["What is transfer entropy, in one line?", "Take two signals X and Y. TE from X to Y is how much better you predict the next Y when you also see X, compared with seeing only the past of Y. It has a direction: X to Y is not the same as Y to X."],
    ["How is this different from activation patching?", "Patching changes an activation and measures the effect on the output. TE changes nothing. It is a statistic over activations you already recorded. So it is cheaper, but it is correlational, not causal."],
    ["Where is the time axis in a transformer?", "TE needs a past and a future. My reading is that depth plays that role: the state at layer l is the past, the state at layer l+1 is the future. The abstract does not spell this out."]
  ],
  gaps: "the estimator itself, what plays the role of time, which tasks and how many inputs, and the size of the pruning gain."
},

"151845": {
  plain: "A circuit found in one model may be an accident of that training run. This paper looks for what is the same across models trained separately. Its method, Algorithmic Core Extraction (ACE), finds the smallest subspace of activations that the task needs and that is enough for the task. In six LLMs, subject-verb agreement comes down to one direction, and that direction lines up across the models.",
  beats: [
    "Top left is a made-up prompt with a plural subject (\"keys\"); both models continue with \"are\". Below are two clouds of dots, one per model: GPT-2 Small and Qwen2.5. Each dot stands for the activation of one sentence. Violet dots are sentences with a singular subject, blue dots plural. The clouds are drawn, not data.",
    "A mint arrow goes through each cloud: the AGREEMENT AXIS. ACE found it as the smallest subspace that is necessary (remove it and agreement fails) and sufficient (keep only it and agreement still works). Here it is one direction. The dots collapse onto the arrow because nothing else matters for this task. The second model gets the SAME AXIS, although its weights are different.",
    "Now the groups have swapped ends on both arrows: the component along the axis was flipped. In the prompt box the model now continues \"is\". The abstract says this flip inverts singular and plural all through free generation. The big number: one axis, found in all six models.",
    "Inside the frame: six LLMs, one grammar task. Outside: other grammar rules and tasks in LLMs, and cores that are not a linear subspace. The paper also studies small synthetic tasks (Markov chains, modular addition) that the film does not show."
  ],
  parts: [
    ["TOY EXAMPLE", "A made-up agreement prompt. The noun next to the verb (\"cabinet\") is singular, the subject (\"keys\") is plural, so the model must track the subject.", 0],
    ["singular / plural", "Activations grouped by the grammatical number of the subject. Which layer and token they are read at is not in the abstract.", 0],
    ["GPT-2 SMALL / QWEN2.5", "Two of the six models, trained by different labs on different data. The others: GPT-2 Medium and Large, LLaMA-3.1, Gemma-2.", 0],
    ["AGREEMENT AXIS", "The algorithmic core for this task: one direction in activation space. Found by ACE, then checked by intervention.", 1],
    ["SAME AXIS", "The direction found in one model lines up with the one found in another. How two spaces of different width are compared is not in the abstract.", 1],
    ["is  ← axis flipped", "Output after the sign of the component along the axis is reversed. Plural is now treated as singular.", 2],
    ["1 axis", "The core has dimension one for agreement, in all six language models.", 2]
  ],
  asks: [
    ["Is this not a steering vector for number?", "The flip is steering, yes. What is added: the claim that this one direction is the whole mechanism (necessary and sufficient), and that separately trained models arrive at the same one."],
    ["How can axes align if the models have different sizes?", "They cannot be compared coordinate by coordinate. You need a map between the two spaces or a comparison through behaviour. The abstract only says the axis \"aligns across architectures\"."],
    ["Why look at many models at once?", "Training only selects for behaviour. Many different weights give the same function. What repeats across runs is more likely the computation itself and not a detail of one run."]
  ],
  gaps: "how ACE finds the subspace, at which layer the axis lives, and how alignment across models of different width is measured."
},

"152199": {
  plain: "Every transformer block has an MLP (here: FFN) with a wide hidden layer, and that width is the same in every block. Nobody chose this per layer; it comes from the first Transformer. This paper measures how many dimensions each layer's FFN really uses, with PCA on the hidden activations. Middle layers use the most. A compressed model that gives middle layers more width does better than one with equal width.",
  beats: [
    "Left: an LLM drawn with 8 layers. Right of it, one violet bar per layer: the width of that layer's FFN hidden layer. All bars have the same length, because all layers get the same width.",
    "The bars turn mint and change length. Now each bar is the intrinsic dimensionality of that layer: run text through the model, collect the FFN hidden activations (the vector that goes into the down-projection), do PCA, and count how many components you need to rebuild the vectors up to a fixed cosine similarity. The two lit slabs are the middle layers, which need the most. The profile is a schematic.",
    "Right: the test. A smaller student model is distilled from a teacher. Its FFN widths are pruned either equally in every layer, or following the mint profile, with the same total parameter count. The bars show how many points the profile version wins by. Mint: two Qwen teachers. Violet: LLaMA-3-8B, where the gain is under 1 point.",
    "Inside the frame: 58 models were measured, but only three were used as teachers for pruning. Outside: why the middle needs more, and whether a model trained from the start with this shape would be better."
  ],
  parts: [
    ["LLM · 8 LAYERS", "A stand-in stack. The paper scans 58 open-weight LLMs from 70M to 72B parameters.", 0],
    ["FFN WIDTH: SAME IN EVERY LAYER", "FFN = feed-forward network, the MLP of a block. Width = number of hidden neurons between up-projection and down-projection.", 0],
    ["PCA COMPONENTS NEEDED · SCHEMATIC", "Intrinsic dimensionality: the smallest number of principal components that rebuild the FFN hidden activation up to the fixed cosine similarity.", 1],
    ["POINTS OVER UNIFORM WIDTH · SAME BUDGET", "Score of the student with PCA-guided widths minus score of the student with equal widths. Both have the same number of parameters.", 2],
    ["Qwen2.5-3B / Qwen3-8B / LLaMA-3-8B", "The three teacher models. The gain is larger when the teacher's profile is more uneven; the paper sums this up in one number, σ99.", 2],
    ["58 LLMs profiled · 3 teachers pruned", "The middle-heavy shape was seen across 14 model families. The pruning test is much smaller.", 3]
  ],
  asks: [
    ["Which activation exactly goes into the PCA?", "The input of the FFN down-projection. That is the hidden layer of the MLP, after the nonlinearity, with d_ff dimensions. Not the residual stream."],
    ["Is this the same as counting SAE features per layer?", "No. PCA counts linear directions with variance. It says how much room the activations fill, not how many concepts there are. Features in superposition can be many more than the PCA count."],
    ["What do I do with the profile?", "Use it as a budget plan. If you prune or distil a model, cut the FFN more at the first and last layers and less in the middle."]
  ],
  gaps: "the cosine threshold, the benchmark behind the \"points\", the size of the students, and why LLaMA-3-8B has a flatter profile."
},

"152210": {
  plain: "Semantic roles are \"who did what to whom\": in \"the dog chased the cat\" the dog is the agent and the cat is the patient. This is a classic probing study on decoder-only LMs. Freeze the model, train linear probes on its activations to predict the role of each token, and compare with a model fine-tuned for that task. Much of the role information is already there after pretraining, but not all.",
  beats: [
    "The slabs are the layers of a decoder-only language model, the columns are the tokens of a made-up sentence. Light runs up as the model does its normal next-token computation. Nobody trained this model to label roles.",
    "The weights are frozen. A linear probe reads the residual vector of a token and outputs its role. Two columns light up in mint: \"dog\" is read as AGENT, the one who acts, and \"cat\" as PATIENT, the one acted upon. The layers where the two labels sit are chosen for the drawing only.",
    "Two bars for the role-labelling score. Mint: frozen model plus linear probe. Violet: a model of the same type, fine-tuned on the task. The probe bar is high but lower. The heights are schematic; the abstract has no numbers.",
    "Inside the frame: decoder-only models of several sizes, linear probes only. Outside: whether the model uses these roles in its own computation, and where they sit in large models, where the abstract says the signal is more spread out."
  ],
  parts: [
    ["TOY EXAMPLE · FROZEN DECODER-ONLY LM", "A GPT-style model with fixed weights. The sentence is made up. The abstract does not name the models.", 0],
    ["AGENT", "Semantic role: the participant that does the action. The probe output for the token \"dog\".", 1],
    ["PATIENT", "Semantic role: the participant the action is done to. The probe output for the token \"cat\".", 1],
    ["FROZEN + PROBE", "Role labelling done by a linear classifier on frozen activations. Only the probe is trained.", 2],
    ["FINE-TUNED", "The upper reference: all weights of the model are trained on labelled role data.", 2],
    ["ROLE LABELLING · SCHEMATIC", "The task of tagging each word with its role (semantic role labelling). The bar heights are not data.", 2]
  ],
  asks: [
    ["What is new here compared with older probing work?", "The method is standard. The contribution is the comparison across model sizes and against fine-tuning, and the finding that larger models spread the role signal over more dimensions or places."],
    ["Does a good probe mean the model uses roles?", "No. A probe shows the information can be read out linearly. It does not show the next layers read it. That needs an intervention, and the abstract reports none."],
    ["How is a role different from subject and object?", "Subject and object are syntax. Agent and patient are meaning. In \"the cat was chased by the dog\" the subject is the cat, but the agent is still the dog."]
  ],
  gaps: "which models and sizes, which dataset of role labels, which layers work best, and all scores."
},

"152361": {
  plain: "Say the same thing in different words and an LLM mostly answers the same. Still, the activations are not identical. This paper splits the activation space near a sentence into two parts: directions that change when only the wording changes (nuisance), and directions that change only when the meaning changes (invariant). It finds the split by contrasting the two kinds of change, then intervenes on the invariant part.",
  beats: [
    "Each violet dot is the activation of one paraphrase of the same sentence A, taken from some layer of an LLM. The dots spread along a line. The arrow under them names that spread: wording. Moving along it changes how the sentence is said, not what it says.",
    "A second row of dots appears above, in blue: paraphrases of sentence B, which means something else. To get from the A row to the B row you move along the mint arrow, at a right angle to the wording arrow. That direction is the invariant subspace: it stays fixed under rewording and moves only with meaning. Real spaces have many such directions; two are drawn.",
    "The gold dot on the left is an edit. It pushes the A dots along the mint direction, towards B, and they turn gold. The model's output changes. So the invariant part is not only readable, it is used. The grey text adds a side use: the same geometry differs between models, which lets you tell models apart.",
    "Inside the frame: several models and layers, sets of paraphrases. Outside: how large the effects are, long texts, and which layers. The abstract names no model and gives no number."
  ],
  parts: [
    ["paraphrases of sentence A", "One dot per rewording of one sentence. Each is an activation vector of the LLM for that text. How the paraphrases were made is not in the abstract.", 0],
    ["wording", "The nuisance subspace: directions along which activations differ between paraphrases of the same meaning.", 0],
    ["sentence B: other meaning", "Activations for a sentence with a different meaning, again with its rewordings.", 1],
    ["meaning (invariant subspace)", "Directions that do not move under rewording. Found by a contrastive method: meaning-changing differences against meaning-keeping differences.", 1],
    ["edit", "An intervention on the activation: change only its invariant component, then let the model continue the forward pass.", 2],
    ["OUTPUT CHANGES", "The model's answer follows the edited component. This is the causal test.", 2],
    ["IDENTIFIES WHICH MODEL WROTE A TEXT, ZERO-SHOT", "Model attribution: decide which model something comes from. Zero-shot: with no labelled examples of the target model.", 2]
  ],
  asks: [
    ["How is this different from a steering vector?", "A steering vector is one direction from one contrast, for example happy minus sad. Here the contrast is rewording against meaning change, and the result is a subspace that is defined locally, around each sentence."],
    ["What does \"local\" mean here?", "The split into wording and meaning directions is made in the neighbourhood of a sentence. The paper does not claim one global wording subspace for all text."],
    ["How does attribution to a model work?", "The abstract only says invariant representations carry model-specific geometric patterns that allow accurate attribution. The procedure is not described."]
  ],
  gaps: "which models and layers, how paraphrases are produced, the contrastive objective, and how the attribution test is set up."
},

"152961": {
  plain: "Two paraphrases should give activations that agree. This paper turns that sentence into linear algebra with a tool from topology, a sheaf: a way to write down many local \"these two must agree\" rules and ask what is consistent with all of them. The directions on which paraphrases agree form one subspace; the rest measures how badly they disagree. Stacking layers adds loops, and the loops are where the tool says something new.",
  beats: [
    "Each dot is the activation of one sentence at layer 1 (L1) of an LLM. A mint line joins two sentences that are paraphrases of each other. Each line is one small rule: these two vectors should agree. With pairs only, the paper says, the method reduces to the covariance of the differences inside pairs, which is nothing special yet.",
    "The same sentences are now drawn at four layers, L1 to L4, and thin vertical lines join a sentence to itself one layer up. The picture becomes ladders. The gold square is one loop (a 1-cycle): go across a paraphrase link, up one layer, back across, down again. \"Does it commute\" asks: does a layer step keep the two paraphrases in agreement, or does it pull them apart?",
    "Right: a test on CounterFact, a set of factual prompts, with held-out data. Mint: the 20-dimensional subspace on which paraphrases agree (sheaf H⁰). Violet: the subspace that LEACE, a concept-erasure method, leaves untouched, at full hidden size. Left pair GPT-2, right pair Mistral-7B. The small subspace scores higher in both.",
    "Inside the frame: nine architectures, all with paraphrase graphs. Outside: inputs that have no paraphrases, and why one summary number, the harmonic mass, differs by a factor of thousands between models."
  ],
  parts: [
    ["paraphrase pair", "Two sentences with the same meaning. Their two activations at one layer are joined by an edge of the graph.", 0],
    ["L1", "L1 to L4 are layers of the same model. Each row holds the activations of the same sentences at that layer. Four rows are drawn; real models have more.", 0],
    ["1-cycle: does it commute?", "A closed loop in the layer-by-paraphrase grid. If the layer step and the paraphrase link can be done in either order with the same result, the square commutes.", 1],
    ["SHEAF H⁰, 20 DIMS", "H⁰ is the kernel of the sheaf's difference operator: activation directions that are the same across every paraphrase link. Here 20 dimensions of it.", 2],
    ["LEACE, FULL DIM", "LEACE (least-squares concept erasure) removes one concept linearly and keeps the rest. Its kept subspace, at full hidden size, is the baseline.", 2],
    ["GPT-2 / MISTRAL-7B", "Two of the eight architectures in this test. Exact scores are on the bars.", 2],
    ["9 architectures · 124M to 13B · paraphrase graphs", "The range of models used across the three validations in the abstract.", 3]
  ],
  asks: [
    ["What is a sheaf, without the mathematics?", "Think of map sheets that overlap. Each sheet is local data. A sheaf is the rule that sheets must match where they overlap. The global map exists only where all local matches hold. Here the sheets are activations and the overlaps are paraphrase links."],
    ["What is harmonic mass?", "Disagreement can be split into a part you could repair locally and a part that only shows up around loops. Harmonic mass is the size of the loop part. That is my simplified reading; the abstract gives no formula. The paper finds models with high harmonic mass are also more fragile under steering."],
    ["How does this relate to tools I know?", "At one layer it is close to PCA on within-pair differences, the paper says so itself. The layer loops are the added part. The paper also steers along sheaf directions and compares with a probe baseline."]
  ],
  gaps: "what the CounterFact score measures exactly, how the paraphrase graphs are built, and the formula for harmonic mass."
},

"154168": {
  plain: "When does a model \"have\" a capability during pretraining: when the hidden states encode the needed information, or when the output matrix can turn it into logits? This paper separates the two. It follows the unembedding matrix W_U over training checkpoints and shows that a distinction can sit in the hidden state for a while before the unembedding of that time makes it visible in the logits.",
  beats: [
    "The stack is a language model at an early training checkpoint. Mint, at the top of the last column: a probe on the final hidden state separates two cases of a contrast task. Pink, above it: in the logits there is no gap between the two answers. So the information is inside but does not come out.",
    "Right: a gold box, the unembedding matrix W_U taken from a later checkpoint of the same training run. The gold dot carries it to the top of the early model. Only W_U is replaced. All layers below still have their early weights, so the hidden states are exactly the same as before.",
    "The label on top turns mint: with the later W_U the logits now show the gap. Bottom right is a timeline of pretraining: the mint dot marks when the distinction appears in the hidden state, the gold dot when it appears in the logits. The readout comes later. The positions are a schematic.",
    "Inside the frame: Pythia models of several sizes and OLMo-2-7B, on contrast tasks built by the authors. Outside: how long the delay is in training steps, and other model families."
  ],
  parts: [
    ["EARLY CHECKPOINT", "The model with the weights it had early in pretraining. Pythia and OLMo publish many such checkpoints.", 0],
    ["probe: separated", "A probe on the hidden state tells the two cases of the contrast task apart. So the hidden state encodes the distinction.", 0],
    ["logits: no gap", "The model's own output gives both answers about the same score. Hidden state times W_U does not show the distinction.", 0],
    ["W_U", "The unembedding matrix: one row per vocabulary token. A token gets a high logit when the hidden state points along its row.", 1],
    ["swap readout", "Replace the early W_U by the later one. Everything else stays. It is a patching experiment on weights, not on activations.", 1],
    ["logits: gap", "Same hidden states, later W_U: now the two answers get different scores.", 2],
    ["in hidden state / in logits", "Two different moments in training: when the information is available, and when the readout expresses it.", 2]
  ],
  asks: [
    ["Why can a later W_U read an earlier hidden state at all?", "Checkpoints of one run share the same coordinates, and the paper relies on that: row i of W_U is the same token at every checkpoint. My reading: the swap can only work if the hidden-state geometry was already close to its later form."],
    ["Where is the crosscoder from the title keywords?", "Not in the film. The authors train one sparse dictionary over the W_U rows of all checkpoints, with shared features and a decoder per checkpoint. Ablating single features of it reproduces the delayed readout."],
    ["What does this change for my own work?", "A logit lens or a behaviour test on an early checkpoint can say \"not learned yet\" when the information is already there. Test with a probe too before you date a capability."]
  ],
  gaps: "which contrast tasks, at which checkpoints, how large the logit gap becomes, and how long the delay is."
},

"155008": {
  plain: "Dependency parsing draws a sentence as a tree: each word is linked to the word it belongs to. This paper builds such a tree from the model, not from grammar. Take the residual vectors of all tokens at one layer, link tokens whose vectors are similar, and keep only the strongest links that still connect everything. Then look at how the tree changes over layers and over pretraining.",
  beats: [
    "The boxes are the tokens of a made-up sentence. Each arc links two tokens whose residual vectors at one layer are similar. Only the arcs of the maximum spanning tree are kept: the set of links that connects all tokens, has no loop, and has the highest total similarity. Mint arcs join direct neighbours. The thin violet arc joins two tokens that are far apart.",
    "Now three rows: the same sentence with its tree at an early, a middle and a late layer. Count the mint arcs. In the middle layer almost every link is between neighbours. In the early and the late layer most links are long violet ones. The three trees are invented to show the idea.",
    "The plot on the right: left to right is layer, up is the local-span score, how strongly tokens that stand next to each other in the text are also close in representation space. It peaks in the middle. The curve is a schematic. The caption adds a second finding: during pretraining, short spans show up first and longer ones later.",
    "Inside the frame: residual streams, across layers and across pretraining checkpoints. Outside: whether these trees match real syntax trees, and whether the model's computation depends on them. No model is named and no number is given."
  ],
  parts: [
    ["TOY EXAMPLE · MINT = EDGE BETWEEN NEIGHBOURS", "The sentence and all trees are made up. A mint arc joins tokens at positions i and i+1. A violet arc joins tokens further apart.", 0],
    ["the · old · man · sat · on · bench", "The tokens. Each one has a residual vector at every layer; the trees are built from those vectors.", 0],
    ["EARLY LAYER / MIDDLE LAYER / LATE LAYER", "The tree is rebuilt at each layer from that layer's residual vectors. Three layers stand in for all of them.", 1],
    ["LOCAL-SPAN SCORE", "A measure of how much contiguous tokens are also neighbours in representation space. The exact formula is not in the abstract.", 2],
    ["middle", "The depth where the score is highest: local spans, such as phrases, are most tightly grouped there.", 2],
    ["residual streams · layers · pretraining checkpoints", "What was analysed. The models are not named in the abstract.", 3]
  ],
  asks: [
    ["What is a maximum spanning tree?", "Imagine every pair of tokens joined by a rope, with strength equal to their similarity. Keep the strongest ropes that still tie all tokens into one piece, without any loop. For n tokens that leaves n-1 ropes."],
    ["How is this different from reading attention patterns?", "Attention shows who reads from whom in one head. This ignores the heads and looks only at the result: where the token vectors ended up relative to each other, in one picture per layer."],
    ["Is this a parse tree?", "It is inspired by dependency trees, but the abstract does not compare with real parses. What it measures is local grouping, and that could come from position as well as from syntax."]
  ],
  gaps: "which models, which similarity measure, the formula of the local-span score, and any comparison with gold syntax trees."
}

});

RUSH.context({

"155580": {
  plain: "The model here is Mamba, not a transformer. Mamba has no attention. It reads tokens one by one and keeps everything it has seen in one fixed-size state vector. The task is associative recall: read key-value pairs, then give the value for a key asked again. The paper reverse-engineers how Mamba does this, finds that it works like a hash table with a linear hash function, and derives how many keys fit.",
  beats: [
    "Top: a made-up prompt. Three key-value pairs, then the key b again. Mamba answers 7, the value stored with b. Below are the three keys, and at the bottom a row of empty boxes: the Mamba state, the only memory the model has. A transformer could look back at the pair with attention. Mamba cannot, so the pair must be written into the state.",
    "Arrows now go from each key to one box, and the value sits in that box: a→3, b→7, c→1. The mapping from key to place is the linear hash: a linear map applied to the key's embedding. When b is asked again, the same map points to the same place (gold) and the 7 is read out. Real states are vectors and the places overlap; separate boxes are a simplification.",
    "The plot: left to right is the size of the state, up is the largest vocabulary of keys that is still recalled with no error. The mint line is the lower bound predicted by the theory. The violet dots are measured models. They sit just above the line, so the bound is tight. The shape of the line is a drawing.",
    "Inside the frame: Mamba on the synthetic recall task, with vocabulary, state and embedding size varied. Outside: recall inside natural text, and keys that match only roughly."
  ],
  parts: [
    ["TOY EXAMPLE", "A made-up associative recall prompt: pairs key→value, then a query key. The real task uses a larger vocabulary of keys.", 0],
    ["MAMBA STATE", "The hidden state of a state-space model: a fixed-size vector, updated at each token by a recurrence. It replaces the attention over past tokens.", 0],
    ["linear hash", "A hash function sends a key to an address. Here the address is a linear function of the key embedding, learned in training. The paper finds the circuit that computes it.", 1],
    ["MAX VOCAB RECALLED", "The largest number of different keys for which recall is still perfect.", 2],
    ["STATE SIZE", "Number of dimensions of the Mamba state. One of the inputs to the bound, next to context length and embedding size.", 2],
    ["— PREDICTED LOWER BOUND", "The recall scaling law: from state, context length and embedding size, the theory guarantees at least this vocabulary is recalled.", 2],
    ["measured", "The largest vocabulary trained models really recall without error, for comparison with the bound.", 2]
  ],
  asks: [
    ["Why does hashing theory apply to a neural network?", "The Johnson-Lindenstrauss lemma says: project many points with a linear map into fewer dimensions, and they stay apart if the target is not too small. Keys are the points, the state is the target. That gives a limit on how many keys stay distinguishable."],
    ["How is this interpretability of LLMs?", "It is mechanistic interpretability, but of Mamba on a synthetic task, not of a transformer LLM. The link to language is indirect: recall accuracy is known to correlate with language modelling quality."],
    ["How is this different from induction heads?", "An induction head solves the same task by attending back to the earlier key. Mamba has no way to look back, so it must compress all pairs into the state. That is why capacity is the central question here."]
  ],
  gaps: "the circuit itself, the formula of the bound, model sizes, and the measured numbers."
},

"156753": {
  plain: "What must the hidden state of a next-token predictor contain? Theory gives a clean answer: a predictive sufficient statistic, a summary of the past that is enough to predict the future as well as the full past would. In some settings that summary is a readable object, such as the posterior over a hidden variable. The paper tests this with probes, ending with topics in real text.",
  beats: [
    "The stack is an autoregressive language model, the columns are four words of a made-up text. The words come from two topics: \"goal\", \"team\", \"match\" from sport and \"vote\" from politics. The grey line on top states the assumption: the text was generated from a hidden mixture of topics. The model never sees that mixture, only the words.",
    "The last column lights up in mint. A linear probe sits on the hidden state of the last token. The theory says this vector must hold whatever in the past helps to predict the next words. If text comes from a topic mixture, the best summary of the past is the estimate of that mixture. So the probe is trained to output it.",
    "Right: two pairs of bars, one pair per topic. Violet is the topic share that LDA, a classical topic model, infers for this text. Mint is what the probe reads from the hidden state. The mint bars land close to the violet ones. The values are a toy example; the abstract gives no numbers.",
    "Inside the frame: synthetic settings where the right statistic is known exactly, and LDA topics on synthetic and natural text. Outside: other hidden variables of real text, and whether the model's next-token prediction uses this information."
  ],
  parts: [
    ["TOY EXAMPLE · AUTOREGRESSIVE LM", "A transformer trained on next-token prediction. Small ones trained on synthetic data, and large LLMs for the topic test. Not named in the abstract.", 0],
    ["generated from a hidden topic mixture", "The generating story: first draw how much of each topic the text has, then draw each word from one of the topics.", 0],
    ["linear probe", "A linear map from the hidden state to the latent quantity, here the topic shares. Trained on many texts.", 1],
    ["TOY: LDA (VIOLET) · PROBE (MINT)", "LDA = latent Dirichlet allocation. It models each document as a mix of topics and each topic as a list of likely words. Its output is the target.", 2],
    ["SPORT / POLITICS", "Two invented topics. The bar height is the share of the text that belongs to the topic.", 2],
    ["exchangeable + latent-state models · LDA topics", "Exchangeable: word order does not matter, as with coin flips. Latent-state: a hidden state changes over time, as in a hidden Markov model.", 3]
  ],
  asks: [
    ["What is a sufficient statistic, by example?", "You watch coin flips and must predict the next one. You do not need the whole sequence. The count of heads and tails is enough. That count is the sufficient statistic, and the theory says the hidden state must encode it."],
    ["How is this different from a normal probing paper?", "Most probing asks \"is property X in there?\" for an X someone picked. Here theory says in advance what must be in there, and the probe tests that prediction."],
    ["Why topics for real text?", "For real language nobody can write down the full sufficient statistic. Topics are one part of it that can be computed with LDA, so they serve as a testable piece."]
  ],
  gaps: "which models, which layer and token the probe reads, the corpora, and how close probe and LDA are in numbers."
},

"156083": {
  plain: "Train the same SAE twice with different random seeds and many features do not match. You would hope the important features are the stable ones. This paper finds the opposite, and a cause: in middle layers one direction (the first principal component, PC1) holds almost all the variance of the residual stream. Each seed cuts that one direction into different sparse features. Taking PC1 out before the SAE fixes most of it.",
  beats: [
    "Left: residual activations of an LLM, each dot one token. The cloud is stretched into a line, because one direction dominates. The beam feeds them into an SAE trained with seed A. The pink latents are among its 50 most important features, ranked by how much the model's output changes when the feature is set to zero. They have no partner in a second SAE trained with seed B.",
    "The gold arrow through the cloud is PC1, the direction of largest variance. The gold arc is the bypass: the PC1 component of each activation is cut out before the SAE and travels around it. The cloud shrinks to a round blob: what is left for the SAE has no dominant direction. After the SAE, the PC1 component is added back to the reconstruction.",
    "The SAE is trained again on the blob. Now its important latents are mint: the same features also appear under seed B. The big number is the share of top-50 features that are recovered across seeds with the bypass, over nine models.",
    "Inside the frame: nine models from five families, middle layers. Outside: features that are not in the top 50, and layers where no single direction dominates. The caption is the fine point: PC1 itself is stable; only the way an SAE splits it into sparse pieces is not."
  ],
  parts: [
    ["RESIDUAL ACTIVATIONS", "Residual stream vectors from a middle layer of an LLM, one per token. The SAE training data.", 0],
    ["SAE · SEED A", "One SAE. Seed B is a second SAE with the same data and settings; only the random initialisation differs.", 0],
    ["top-50: not in seed B", "A feature among the 50 with the largest zero-ablation effect, with no matching feature in the other seed's dictionary.", 0],
    ["PC1", "First principal component of the activations. It explains 70 to 99.9% of the variance in middle layers. This is called anisotropy.", 1],
    ["PC1 BYPASS", "Project PC1 out of the SAE input, train and run the SAE on the rest, add the PC1 part back at inference.", 1],
    ["also in seed B", "A feature with a close match in the SAE trained from the other seed. The paper calls these shared; features without a match are orphans.", 2],
    ["74–97%", "Top-50 feature recovery across seeds with the bypass. The range is over the nine models.", 2]
  ],
  asks: [
    ["Why can an SAE not learn PC1 in a stable way?", "PC1 is dense: nearly every token has a large value on it. An SAE must write it as a sum of sparse features. There are many ways to cover one line with sparse pieces, and each seed finds another one. The pieces are big, so they top the importance ranking."],
    ["Is this the same as subtracting the mean?", "Not the same. The mean is one fixed vector. PC1 is a direction along which the activations vary a lot. The bypass removes that varying component for each token, then restores it."],
    ["What do I do with this?", "If you compare features across seeds or run circuit work on top features, check how much variance PC1 holds at your layer. If it is large, project it out before training the SAE."]
  ],
  gaps: "what PC1 encodes, how two features are matched across seeds, and recovery without the bypass as a number."
},

"153459": {
  plain: "The model here is a generative music transformer, not a text LLM. One piece of music can be played in many ways. Inside the model, \"which piece\" and \"how it is played\" are mixed in the same residual stream. The paper builds an SAE with two branches on that residual stream and trains it so that one branch holds the identity of the work and the other holds the performance. The only labels used are which recordings are the same piece.",
  beats: [
    "Left: two audio waveforms, the same piece played by two pianists. Each goes through the music model (not drawn), and the bright beam is the model's residual stream activation. The prism is the SAE reading it. The violet latents fire for both things at once: the piece and the way of playing are not separated.",
    "The same SAE is now shown with its two branches. The upper latents, blue, are the work branch: meant to hold what recordings of the same piece share. The lower latents, mint, are the performance branch: it takes what differs between recordings of one piece. Both together still rebuild the activation.",
    "Two latents in the performance branch turn gold: they are steered, and the change is decoded back into the model's residual stream. The lower waveform turns gold: the generated audio sounds like another performer. The upper label says the piece itself stays the same.",
    "Inside the frame: three collections with many versions per work. Outside: how clean the split is in numbers, and other music models. The pianists are the film's example; the corpora also contain jazz and pop covers."
  ],
  parts: [
    ["SAME PIECE · TWO PIANISTS", "Two recordings of one work. Such groups are the training signal: the title says they share the work, so their differences are performance.", 0],
    ["music model", "The beam is the residual stream of a generative music transformer for this audio. The abstract does not name the model or the layer.", 0],
    ["DUAL-CONTRASTIVE SAE", "DC-SAE: one sparse autoencoder with two groups of latents, trained with reconstruction plus contrastive terms that use the work label.", 0],
    ["WORK BRANCH", "Latents for work identity: what stays the same when another performer plays the piece.", 1],
    ["PERFORMANCE BRANCH", "Latents for how it is played. No performer names were given, yet this branch ends up grouping by performer.", 1],
    ["steer", "Change latents of the performance branch and write the decoded difference into the residual stream while the model generates.", 2],
    ["PERFORMER SHIFTS / WORK UNCHANGED", "The outcome on generated audio: the perceived performer changes, the composition does not.", 2]
  ],
  asks: [
    ["How is this different from a normal SAE?", "A normal SAE gives one flat list of features. Here the latents are split into two groups in advance, and extra loss terms push work information into one group and the rest into the other."],
    ["What does \"contrastive\" do here?", "My reading: two recordings of the same work should look alike in the work branch, and two different works should not. The second contrast, for the other branch, is not described in the abstract."],
    ["Could I use this idea on an LLM?", "Yes, wherever cheap group labels exist. For example content against style: paraphrases of one text share the content branch, and the style branch takes the rest."]
  ],
  gaps: "which music model and layer, the two contrastive losses, how the performer shift was judged, and all scores."
},

"151653": {
  plain: "An SAE looks at one token position at a time. Some things a model does are spread over several positions, for example backtracking in a reasoning trace: \"wait, no\". This paper trains a dictionary that reads a window of positions together, a temporal crosscoder, and builds a benchmark, TempBench, to test such methods. The clearest gain is on finding and causing backtracking.",
  beats: [
    "The stack is a reasoning model, the columns are tokens of a made-up reasoning trace. The model writes x=5, then \"wait\", \"no\", and corrects to x=3. The two gold columns are where the change of course happens. This behaviour is called backtracking.",
    "Violet, lower left: a normal SAE. It reads the residual vector at one position, here \"wait\". Mint, above: the temporal crosscoder. The mint box covers three neighbouring positions at one layer. Its latents are computed from the vectors of several positions together. So one feature can stand for a pattern that runs over several tokens. The two layers are chosen for the drawing only.",
    "Right: two bars, both compared with conventional SAEs. DETECT: features of the temporal crosscoder find backtracking at a 40% higher rate. INDUCE: when you steer with these features, backtracking is caused 15% more effectively.",
    "Inside the frame: TempBench, with two synthetic and four real-world settings. On the real ones the method wins two of four. Outside: which LLMs were used, and windows longer than a few tokens."
  ],
  parts: [
    ["TOY EXAMPLE · REASONING TRACE", "A made-up chain of thought with a correction in the middle. Not from the paper.", 0],
    ["backtracks here", "The tokens where the model drops its earlier line and corrects it.", 0],
    ["SAE", "A conventional sparse autoencoder: input is the residual vector of one token at one layer.", 1],
    ["TEMPORAL", "The temporal crosscoder. A crosscoder is one dictionary that reads and rebuilds several activations at once. Usually these are layers or models; here they are positions.", 1],
    ["DETECT", "How often a feature of the dictionary marks the backtracking moments. 40% higher than with conventional SAEs.", 2],
    ["INDUCE", "How well steering with such a feature makes the model backtrack. 15% more effective than with conventional SAEs.", 2],
    ["TempBench · 2 synthetic + 4 real settings", "The benchmark the authors built: tasks where the interesting structure lies across time, with and without known ground truth.", 3]
  ],
  asks: [
    ["Does attention not already put context into each position?", "It does, in part. That is why a normal SAE works at all. But the SAE can only use what the model wrote into that one vector. A feature like \"a correction starts here\" may be clear only when you see the states before and after together."],
    ["How is this different from a normal crosscoder?", "The same idea with another axis. A layer crosscoder shares features across layers at one position. This one shares features across positions at one layer."],
    ["What is the cost?", "The input is several vectors, so the dictionary is larger and a feature no longer belongs to one token. The abstract also shows the limit: on two of four real settings another architecture is better."]
  ],
  gaps: "the window size, the exact architecture, which models and layers, and what the four real-world settings are."
},

"139009": {
  plain: "SAE benchmarks treat all features as equal: average interpretability, sparsity, dead features. But when you use an SAE for attribution or circuits, a few features carry most of the model's computation. This paper says the goal should be a basis of \"atomic interpretable units\", and checks the features by weight. Result: the features that matter most are the least interpretable and the most redundant.",
  beats: [
    "The beam is an LLM activation going into an SAE (the prism). The dots are its latents, all lit in the same mint: each one counts the same in the usual evaluation. The label on top is the verdict of standard metrics: this SAE looks monosemantic.",
    "A gold bar appears next to each latent: its dominance, how much this feature contributes to the model's computation. The bars are very unequal. Three latents have long bars, the rest short ones. The paper's score, DAME, weights the monosemanticity check by this dominance.",
    "The three dominant latents turn pink. The plot on the right: left to right is dominance, up is interpretability. The curve falls: the more a feature contributes, the harder it is to describe with one concept, and the more it overlaps with other features. The curve is a schematic.",
    "Inside the frame: hundreds of SAEs, several architectures and model families. Outside: how large the drop is, and a way to train SAEs that avoids it. The abstract gives no numbers."
  ],
  parts: [
    ["activation", "A vector from inside an LLM, the SAE input. Which layers and models is not in the abstract.", 0],
    ["STANDARD METRICS: PASS", "Existing scores such as automated interpretability, sparsity and reconstruction, where every feature has the same weight.", 0],
    ["DOMINANCE", "The paper's word for how much a feature contributes to model computation. How it is computed is not in the abstract.", 1],
    ["INTERPRETABILITY", "How well a feature matches one human-readable concept. Falls as dominance goes up.", 2],
    ["hundreds of SAEs · several architectures and models", "The benchmark run. The pattern is reported as systematic across them.", 3]
  ],
  asks: [
    ["What is an atomic interpretable unit?", "The paper's name for the target: the features should form a coordinate system where each axis is one meaning (interpretable) and no axis repeats or contains another (atomic). Monosemantic alone only covers the first half."],
    ["What does DAME stand for?", "Dominance-Aware Monosemanticity Evaluation. A monosemanticity score in which features that carry more of the computation count more. The abstract calls it a proxy metric."],
    ["Why does this matter for circuit tracing?", "An attribution graph is built from the features with the largest effect. If those are the polysemantic and redundant ones, the graph looks clean but its main nodes cannot be read with confidence."]
  ],
  gaps: "how dominance is measured, the DAME formula, which SAEs and models, and the size of the effect."
},

"140034": {
  plain: "This is a position paper about how SAEs, transcoders and crosscoders are judged. All of them are sparse dictionary learning (SDL), and all claim to recover the true features behind activations. The paper argues that none of today's scores measures that. Two dictionaries can get the same scores while one recovered most true features and the other almost none.",
  beats: [
    "Left: two dictionaries, A on top (violet) and B below (blue). Each prism is one trained dictionary, the dots are its latents. Right: three pairs of bars, one pair per standard score. In each pair the violet and the blue bar have the same height. On paper A and B are equally good. The heights are schematic.",
    "Now the test that real LLMs do not allow. The input (\"KNOWN FEATURES IN\") is built from features the experimenter chose, so the right answer is known. Each latent is checked against them. In A almost all latents turn mint: they match a true feature. In B one latent matches and the others go dark.",
    "A new pair of bars appears at the far right: true features recovered. Tall mint bar for A, short pink bar for B. The three old pairs did not move. So the standard scores did not see a large difference in the one thing the method is for.",
    "Inside the frame: a theory argument and three lines of experiments. Outside: the benchmark itself. The paper lists principles such a benchmark should follow, it does not deliver one. And the hardest part stays open: real LLMs have no known ground truth."
  ],
  parts: [
    ["DICTIONARY A / DICTIONARY B", "Two sparse dictionary learning methods trained on the same activations. Stand-ins; the abstract does not name the methods compared.", 0],
    ["RECON", "Reconstruction loss: how well the dictionary output rebuilds its input.", 0],
    ["AUTOINTERP", "Automated interpretability: an LLM writes a description of a feature and the score checks if the description predicts when it fires.", 0],
    ["PROBING", "Sparse probing: predict a known label from a few latents.", 0],
    ["KNOWN FEATURES IN", "Data with ground truth: activations made from a known set of feature directions, so recovery can be counted.", 1],
    ["TRUE FEATURES RECOVERED", "Share of the known features that some latent of the dictionary matches. Mint bar: dictionary A. Pink bar: dictionary B.", 2],
    ["SCHEMATIC · NO NUMBERS IN ABSTRACT", "All bar heights are drawn to show the argument. None is a measured value.", 2]
  ],
  asks: [
    ["Why can good reconstruction go with wrong features?", "Many different dictionaries rebuild the same data equally well. The paper says the optimisation provably has such solutions, and that the current scores cannot tell them apart from the right one."],
    ["How does this relate to the random-baseline paper?", "Same direction, another angle. That paper shows random dictionaries score like trained ones. This one argues the weakness is built into the metrics and asks for benchmarks with ground truth before scaling SDL further."],
    ["What can I do today?", "Before trusting a new SAE variant, run it on synthetic activations with planted features and count how many it recovers. It is cheap, and it is the only direct test that exists now."]
  ],
  gaps: "what the three lines of evidence are, which methods were compared, and the list of principles."
},

"148634": {
  plain: "To train an SAE you first run the LLM over a lot of text and save the activations. For big models that can be terabytes on disk, and it is often the real bottleneck. This paper asks if you need that many different activations. The answer: no. SAE quality depends on how many unique activations you have only up to a point. After that you can show the same ones again and again and lose almost nothing.",
  beats: [
    "The grid of violet squares is the store of activations on disk. Each square is one chunk of vectors saved from an LLM layer while it read text. The usual practice: every SAE training step gets fresh vectors, so the store must be as large as the whole training run.",
    "The plot on the right: left to right is the number of unique activations in the store, up is the quality of the SAE trained from it, with the same number of training steps each time. The curve rises fast and then goes flat. The gold dashed line marks where the plateau starts. Right of it, more fresh activations add almost nothing. The curve is a schematic.",
    "On the left only two squares stay lit, now mint: the buffer kept. The gold loop under them is replay: the SAE trains on this small buffer many times until the training budget is used. The big number is how much less storage this needs, at almost the same quality.",
    "Inside the frame: Llama-3.1 and Qwen3 models, three SAE types, early, middle and late layers. Outside: other model families, and transcoders or crosscoders, which may need more variety."
  ],
  parts: [
    ["STORED ACTIVATIONS", "Residual vectors saved to disk from a forward pass of the LLM over a text corpus. One vector per token, at one layer.", 0],
    ["UNIQUE ACTIVATIONS", "The number of different stored vectors, as opposed to the number of training samples the SAE sees in total.", 1],
    ["SAE QUALITY", "Stands for all scores the paper checks: explained variance, reconstruction error, feature absorption, automated interpretability, sparse probing.", 1],
    ["plateau", "The point after which a larger store no longer improves the SAE. Before it, training is limited by diversity.", 1],
    ["BUFFER KEPT", "The smallest store that reaches the plateau. Everything else can be deleted or never computed.", 2],
    ["replay", "Go through the same buffer again in later epochs, as in normal multi-epoch training.", 2],
    ["8–64×", "Reduction in activation storage in the paper's experiments, with negligible loss in quality.", 2]
  ],
  asks: [
    ["Why does repeating data not hurt the SAE?", "My reading: an SAE is a small model and the buffer is still large, so it does not memorise single vectors. Once the buffer covers the directions the features need, a second look at a vector is nearly as useful as a new one."],
    ["How do I find the plateau for my model?", "The paper fits a scaling law that predicts quality from buffer size and number of replays. In practice: train on a few buffer sizes with a fixed step budget and take the smallest one where the scores stop rising."],
    ["Does this save compute too?", "It saves the LLM forward passes for the activations you no longer collect, and the disk. The SAE training steps themselves stay the same."]
  ],
  gaps: "the scaling law formula, where the plateau lies in tokens, and which setting gives 8 and which gives 64."
}

});

RUSH.context({

"148919": {
  plain: "You have SAEs on several layers of an LLM and want to know which feature at layer 6 is \"the same\" as which feature at layer 12. Comparing decoder vectors fails, because each layer has its own geometry. This paper describes a feature by the set of hidden states on which it fires, puts those sets into one common space, and measures how far apart two sets are. The same distance also groups the nodes of a feature circuit.",
  beats: [
    "Two arrows: the decoder vectors of two SAE features. Violet is a feature of the SAE at layer 6, blue a feature of the SAE at layer 12. The layer numbers are a toy example. A cosine between the two arrows means little, because the residual stream at the two layers is organised differently. That is the pink line: no shared space.",
    "The arrows are replaced by two clouds. Each dot is one hidden state of the LLM on which that feature fired, counted with a weight equal to how strongly it fired. Both clouds are drawn in one shared reference space. The mint line names the measure: Wasserstein distance between the clouds. If it is small, the features are called a match.",
    "Right: a feature circuit, such as an attribution graph. Each node is an SAE feature, each line an influence between two features. With the same distance, features with close meaning are merged. The mint nodes form one supernode, the blue ones another. The graph is drawn, not from the paper.",
    "Inside the frame: the two uses, matching across layers and compressing circuits. Outside: how large the gain over baselines is, and matching between different models. The abstract has no numbers and names no model."
  ],
  parts: [
    ["decoder, layer 6 / decoder, layer 12", "The decoder direction of one SAE feature at each of two layers. The usual way to represent a feature, and the baseline here.", 0],
    ["SAME MEANING?  NO SHARED SPACE", "The problem: the two vectors live in residual streams of different layers, so a direct comparison is not reliable.", 0],
    ["layer 6 / layer 12", "Now each feature is a cloud: the hidden states that express it, weighted by its activation on them.", 1],
    ["SHARED REFERENCE SPACE · TOY EXAMPLE", "One common space into which the clouds of all layers are projected. Which space this is, the abstract does not say.", 1],
    ["Wasserstein distance: small → match", "A distance between two distributions: the least total work needed to move one pile of points onto the other.", 1],
    ["FEATURE CIRCUIT", "A graph of SAE features and the effects between them for one behaviour.", 2],
    ["supernode", "A group of features with similar meaning, merged into one node so the circuit can be read. Here the grouping is automatic, not by hand.", 2]
  ],
  asks: [
    ["Why is a cloud better than a decoder vector?", "A decoder vector says in which direction the feature writes at its own layer. The cloud says on which inputs the feature is present. Two features that fire on the same contexts mean the same thing, even if their directions look unrelated."],
    ["What is optimal transport, in everyday terms?", "Two piles of sand. Optimal transport asks for the cheapest way to shovel one pile into the shape of the other. The cost of that plan is the Wasserstein distance. It works on whole distributions, not only on their means."],
    ["How does this differ from a crosscoder?", "A crosscoder is trained to share features across layers from the start. This is a comparison after training, for SAEs that already exist on each layer."]
  ],
  gaps: "the reference space and how states are projected into it, which models and SAEs, and all scores."
},

"149772": {
  plain: "To say what an SAE feature means, people look at the texts that make it fire. This paper does not use any text. It reads a feature from weights: how its decoder direction lines up with the model's token embeddings and with the model's attention weights. That tells what role the feature can play. Then features are ablated to check that the role is real. Done for SAEs on every layer of Gemma-2 and Llama-3.1.",
  beats: [
    "Left: an LLM with an SAE on each layer. One SAE feature at a middle layer is marked in violet. The box on the right is the usual pipeline: collect the texts that make this feature fire and describe what they share. That answers \"when is it on\", not \"what does it do\".",
    "The text box is gone: no activation data. Mint dots run up the column, one feature per layer. Each is tested with two products of weights. Lower label: decoder direction times the embedding matrix, to see if the feature lines up with tokens. Upper label: decoder direction times the attention weights, to see if heads can use it. The pink cross is the check: ablate a feature and see if the predicted effect appears.",
    "The plot: left to right is depth, up is the share of features with a role. Violet, semantic features: many in the first and last layers, few in the middle, a U. Mint, features that take part in attention: a peak in the middle layers. Both curves are schematic.",
    "Inside the frame: two model families, SAE weights only. Outside: effect sizes and transcoders. The caption notes one more result: when input and output embeddings are separate matrices, the U splits into two curves."
  ],
  parts: [
    ["LLM + SAE PER LAYER", "Gemma-2 or Llama-3.1 with a pretrained SAE at each layer. Eight layers are drawn as a stand-in.", 0],
    ["feature", "One SAE latent. Its decoder row W_dec is a direction in the residual stream of that layer.", 0],
    ["USUAL PIPELINE", "Activation-based interpretation: top-activating texts, then a human or an LLM writes a label.", 0],
    ["W_dec · W_embed", "Dot products of the decoder direction with token embeddings. Large for some tokens means the feature is tied to those tokens: a semantic feature.", 1],
    ["W_dec · attention weights", "How strongly the decoder direction lines up with the weight matrices of attention heads. High means attention can use the feature.", 1],
    ["ablate", "Remove the feature in a forward pass and measure the change. This is the causal check on what the weights predicted.", 1],
    ["semantic / attention", "The two roles counted per layer. A feature can also have neither role, or both.", 2]
  ],
  asks: [
    ["What does \"tied embeddings\" mean and why does it matter?", "Tied means the model uses one matrix for input embedding and for unembedding. Then token-aligned features appear near both ends in one U. With two separate matrices, input-aligned features sit early and output-aligned ones late."],
    ["Is this the logit lens on SAE features?", "Related. Decoder times unembedding is what people call the logit effect of a feature. Here the same idea is used for the input side and for attention too, and counted over all features and layers."],
    ["What do I gain over autointerp?", "It needs no dataset and no LLM calls, and it speaks about function. It also shows that some features may have no clean semantic label because their job is routing, not meaning."]
  ],
  gaps: "the exact scores and thresholds, which attention matrices are used, and the third signature about input- and output-oriented features."
},

"150038": {
  plain: "In vision you can ask \"what does this neuron look for?\" by optimising an image until the neuron fires as hard as possible. This is feature visualization. For LLMs it is hard, because text is made of discrete tokens and you cannot take small gradient steps. This paper gives a search method, ADAPT, that finds prompts which strongly activate a chosen SAE latent of Gemma 2 2B.",
  beats: [
    "Top: a candidate prompt, here still nonsense. It runs through Gemma 2 2B (not drawn); the beam is the resulting activation, the prism is an SAE, and one of its latents is the target. The bar on the right shows how strongly the target latent fires on this prompt: almost not at all.",
    "The prompt is rewritten step by step. Beam search keeps several good candidates at once. Then tokens are swapped, and the gradient of the latent with respect to the input tells which swaps are promising. The text becomes \"she deposits cash at her bank\" and the bar fills and turns mint. The prompts are a made-up example for a latent about banks and money.",
    "Right: two bars for the activation reached on the target latent. Violet: earlier prompt-optimisation methods. Mint: ADAPT. The heights are schematic. The grey line adds that people rated the ADAPT prompts as easier to interpret.",
    "Inside the frame: SAE latents of one model at several layers. Outside: other models, and other targets such as single neurons or steering directions."
  ],
  parts: [
    ["TOY EXAMPLE · CANDIDATE PROMPT", "The text being optimised. It starts random and is changed token by token. The strings shown are invented.", 0],
    ["SAE · GEMMA 2 2B", "A sparse autoencoder on activations of Gemma 2 2B. The prompt first goes through the LLM; the SAE reads the activation.", 0],
    ["TARGET LATENT ACTIVATION", "The value of the one SAE latent you want to understand. This is the objective that the search maximises.", 0],
    ["PRIOR METHODS", "Existing discrete prompt optimisers, made for other goals such as jailbreak suffixes. The abstract says they get stuck in local optima here.", 2],
    ["ADAPT", "The paper's method: start from beam search, then mutate tokens guided by gradients, with the mutation adapted during the search.", 2],
    ["LATENT ACTIVATION · SCHEMATIC", "The comparison metric, tied to how strongly the latent fires on real dataset examples.", 2],
    ["ALSO RATED MORE INTERPRETABLE BY PEOPLE", "A human study: readers found the ADAPT prompts more understandable than those of other methods.", 2]
  ],
  asks: [
    ["Why not take the top-activating examples from a dataset?", "That is the standard way, and it costs a pass over a large corpus for every dictionary. It also shows only what the corpus contains. Optimisation can find triggers that no dataset text has."],
    ["How can a gradient help when tokens are discrete?", "Take the gradient of the latent with respect to the one-hot token input. It gives a first guess for each position: which other token would raise the latent most. Then the best guesses are tried for real."],
    ["Could the result be an adversarial string?", "Yes, that is the main risk of such methods: high activation from text that means nothing. The human rating and the dataset-based metrics are there to check this."]
  ],
  gaps: "the details of the adaptive mutation, the prior methods compared, which layers, and all numbers."
},

"150168": {
  plain: "This is not about LLMs. Earth observation foundation models such as AlphaEarth and Tessera turn satellite data into one embedding vector for every small patch of the planet. People use these vectors for crop maps, ecology and water. But one dimension of the vector mixes unrelated things. The paper trains SAEs on these vectors, as you would on a residual stream, and checks the features against existing maps.",
  beats: [
    "The grid is a toy map: each cell is one place on Earth, and each place has one embedding vector from the Earth model. Pink cells are places where one single dimension of that vector is high. They are scattered with no pattern. The beam stands for the embedding vector of a place going into the SAE (prism); the dots are SAE latents.",
    "The map now shows where one SAE latent is active, in mint. The cells form connected regions: a round one, a strip, a corner. The latent on the right is named water. The name comes from comparing the latent's map with a reference map of land cover, not from an LLM.",
    "The same water cells are now split over three latents, each with its own colour: violet for ocean in the corner, mint for the lake, blue for the river that joins them. No label told the SAE these subtypes exist. The grey line: three SAE training recipes were compared and Matryoshka BatchTopK was best.",
    "Inside the frame: two embedding models and a registry of reference maps. Outside: concepts for which no reference map exists, and other Earth models. The abstract gives no scores."
  ],
  parts: [
    ["ONE EMBEDDING DIMENSION · TOY MAP", "The value of one coordinate of the embedding, drawn at each place. Pink = high. The map is invented.", 0],
    ["SAE", "A sparse autoencoder trained on the embedding vectors of many places. Its input is one vector per place, not an image and not a token.", 0],
    ["ONE SAE FEATURE · TOY MAP", "Where one SAE latent is active. A good feature covers one type of surface and forms contiguous regions.", 1],
    ["water", "A label assigned by matching the feature's map with a reference product, for example a land-cover map.", 1],
    ["river / lake / ocean", "Three latents that divide the water class. The reference labels have only \"water\"; the SAE found the subtypes.", 2],
    ["3 SAE RECIPES TESTED · MATRYOSHKA STRONGEST", "ReLU with L1 penalty, BatchTopK, and Matryoshka BatchTopK, which trains nested dictionaries of growing size.", 2],
    ["AlphaEarth · Tessera · curated label registry", "The two embedding models, and the set of categorical and continuous reference maps used for scoring.", 3]
  ],
  asks: [
    ["Why does autointerp with an LLM fail here?", "There is no text to show. The top-activating examples of a feature are places on Earth. So the authors score a feature by how well its map agrees with known maps, and by whether its regions hold together in space."],
    ["Is this the same as an SAE on an LLM?", "Same tool and same recipes. What differs: one vector per location, no layers to choose from since the embedding is the model's final output, and space plays the role that context plays in text."],
    ["What is it good for?", "Two uses in the paper. Finding subclasses nobody labelled. And estimating where a downstream model can be trusted: if the features of a new region differ from the training regions, it is out of distribution."]
  ],
  gaps: "dictionary sizes, how the label matching is scored, and how much better than raw dimensions the features are."
},

"150843": {
  plain: "In-context learning: you put a few solved examples (demonstrations) in the prompt and the LLM does the task better. Which examples you pick matters a lot. The usual way picks examples whose text is similar to the query. This paper picks them by what they do inside the model: it finds SAE features whose activation goes up or down with how useful a set of demonstrations is, and uses those features to choose.",
  beats: [
    "Left: the ICL prompt, a set of demonstrations plus the query. It runs through the LLM, and an SAE on the model's activations gives features. Four of them are drawn with a bar for their activation. On the right is the quantity of interest, the utility of this demonstration set. It is still a question mark.",
    "The bars move. Features a and b, mint, are strongly active. Features c and d, pink, are almost off. Mint features are ones whose activation rises with utility across many sampled demonstration sets. Pink ones go with low utility. From this pattern the utility is predicted as high. The four features are a schematic.",
    "Right: the gain when demonstrations are retrieved with these features, compared with the strongest other selection method. Three task types, each with its own score: accuracy for classification, BLEU-4 for generation, exact match for reasoning.",
    "Inside the frame: three kinds of benchmarks. Outside: which models were used, and whether features found on one dataset work fully on a new task. The abstract says they transfer in part."
  ],
  parts: [
    ["ICL PROMPT", "In-context learning prompt: several demonstrations (input with its answer) followed by the query to solve.", 0],
    ["SAE FEATURES OF THE MODEL", "Latents of an SAE on the target LLM, read while the model processes the prompt. Layer and SAE are not in the abstract.", 0],
    ["SET UTILITY", "How much this set of demonstrations helps: the model's score with the set, relative to its zero-shot score without any.", 0],
    ["+ raises utility", "Features whose activation differences between sets line up with utility differences. The top positive entries of the PULSE vector.", 1],
    ["− lowers utility", "Features that are more active for sets that hurt. The top negative entries of the vector.", 1],
    ["GAIN OVER STRONGEST BASELINE", "PULSE-Retriever against the best competing selection method, in the units of each benchmark type.", 2],
    ["ACCURACY / BLEU-4 / EXACT MATCH", "Classification accuracy, a 4-gram overlap score for generated text, and the share of answers that match exactly.", 2]
  ],
  asks: [
    ["How are the utility features found?", "With a small labelled set. Sample many candidate demonstration sets, measure the utility of each on the target model, record the SAE activations, and keep the features whose activation differences best follow the utility differences."],
    ["How is this different from a probe for utility?", "A probe would be one dense direction. Here the predictor is a sparse vector over SAE features, so you can open the selected features and read what they respond to."],
    ["What is PULSE-Retriever?", "The version for large pools. Scoring every possible set is too slow, so the size of each vector entry is used as a mask that says which features matter when searching the pool."]
  ],
  gaps: "which LLMs and SAEs, the layer, the size of the discovery set, and what the selected features look like."
},

"151226": {
  plain: "An SAE gives you a flat list of features. \"Dog\" and \"animal\" are two entries with no link, although one concept contains the other. This paper changes the SAE architecture so that the dictionary itself is a hierarchy: general concepts above, specific ones below. The abstract claims this can be learned on LLM activations and improves reconstruction, interpretability and compute cost. It gives no details.",
  beats: [
    "Six dots in a row: six features of a standard SAE, with made-up names. \"vehicle\" and \"animal\" stand between \"dog\", \"cat\", \"bus\" and \"car\" in no order. The dictionary has no place to store that a dog is an animal.",
    "The dots move into two small trees and turn mint. \"animal\" is now a parent with children \"dog\" and \"cat\"; \"vehicle\" is a parent of \"car\" and \"bus\". The lines are part of the architecture: a child feature is defined below its parent. The small lights running along the lines show that dependence.",
    "Right: three arrows pointing up. Reconstruction, interpretability and compute efficiency all get better with the hierarchical SAE. The grey line is honest about it: only the direction is known, no numbers.",
    "Inside the frame: internal representations of LLMs, with no model named. Outside: how large each gain is, and whether the learned tree matches a taxonomy a human would write."
  ],
  parts: [
    ["FLAT DICTIONARY · TOY EXAMPLE", "A standard SAE: every latent is independent of every other. The six names are invented.", 0],
    ["dog / cat / bus / car", "Specific concepts. In the tree they become children.", 0],
    ["animal / vehicle", "General concepts. In the tree they become parents of the specific ones.", 0],
    ["HIERARCHICAL DICTIONARY · TOY EXAMPLE", "The modified SAE: latents are arranged in a learned tree of general and specific concepts.", 1],
    ["RECONSTRUCTION / INTERPRETABILITY / COMPUTE EFFICIENCY", "The three claimed improvements over a standard SAE.", 2],
    ["DIRECTION ONLY · NO NUMBERS IN ABSTRACT", "The abstract says \"improves\" and \"significant\" without any value or baseline.", 2]
  ],
  asks: [
    ["Why is a flat list a problem in practice?", "It causes feature absorption. The \"animal\" feature stops firing on dogs because the \"dog\" feature already covers them. Then \"animal\" has holes and its label is wrong for part of its inputs."],
    ["How is this different from a Matryoshka SAE?", "Matryoshka SAEs nest dictionaries by size: a small one inside a larger one. That gives coarse and fine features but no explicit parent link. This paper says it models the hierarchy explicitly. How, the abstract does not tell."],
    ["Why would a hierarchy save compute?", "My reading: if a child can only fire when its parent fires, you only need to evaluate the children of active parents and not the whole dictionary. The abstract only states the gain."]
  ],
  gaps: "the architecture, the depth of the tree, which LLMs, the baselines, and every number."
},

"151242": {
  plain: "How do you know SAE features are real structure and not only a product of the method? Usual checks stay inside the model. This paper checks against something outside: the human brain. People read text while EEG records their brain activity. An LLM reads the same text and an SAE gives its features. The paper tests how well the SAE features line up with the EEG signal, for three LLMs.",
  beats: [
    "Top: the outline of a head with four electrodes and four violet traces. That is EEG: sensors on the scalp measure small voltages produced by many neurons firing together, many times per second, while the person reads. Bottom: three blue traces. Each is the activation of one SAE feature of an LLM over the words of the same text.",
    "Gold boxes mark two stretches of the text. Inside each box some EEG channels and some SAE features show a burst at the same time. This is the comparison: over the course of the text, do feature activations and brain signal rise and fall together? The traces are drawn, not recorded.",
    "Right: two bars for the alignment score. Mint: features of the trained SAE. Violet: controls that keep the SAE architecture or the amount of data but not the learned code. The trained SAE is far higher. The heights are schematic.",
    "Inside the frame: three LLMs, EEG from natural reading. Outside: other brain recordings such as fMRI, and which features align. The caption is the main caution: a statistical match does not show that brain and model compute in the same way."
  ],
  parts: [
    ["EEG: SCALP VOLTAGE WHILE READING", "Electroencephalography. Good time resolution, poor spatial resolution: each channel mixes signals from large brain areas.", 0],
    ["SAE FEATURES OF AN LLM · SAME TEXT", "Activations of SAE latents, from a pretrained SAE on one of three LLMs, at each word of the text the person read.", 0],
    ["aligned in time", "Moments in the text where features and EEG channels change together. Words give the common clock for both signals.", 1],
    ["EEG ALIGNMENT · SCHEMATIC", "A score for how well SAE features match the EEG. The abstract does not say how it is computed.", 2],
    ["LEARNED SAE", "The real, trained sparse code.", 2],
    ["CONTROLS", "Comparisons that test if the match comes from generic properties: the architecture alone, or the scale of the training data.", 2]
  ],
  asks: [
    ["Why should an SAE look like a brain at all?", "The authors' argument: both are sparse codes over many more units than input dimensions. Only a few units are active for any input. That is a known principle in neuroscience and it is the training goal of an SAE."],
    ["How is such alignment usually measured?", "The common way is an encoding model: fit a linear regression from the features to the EEG on part of the text, then test the prediction on the rest. The abstract does not confirm this is the method here."],
    ["What does this tell me about my SAE?", "It is one more external check, next to reconstruction and autointerp. A trained SAE beating its controls says the learned code carries structure that also shows up in human reading. It does not say which features are right."]
  ],
  gaps: "which LLMs and SAEs, the EEG dataset, the alignment measure, and all numbers."
},

"151251": {
  plain: "A standard SAE gives every feature one direction. But some features in LLMs are known to be multi-dimensional, for example the days of the week lying on a circle. This paper proves that a standard SAE must then split such a feature into many almost parallel latents, and proposes SASA: an SAE where each latent is a small subspace, a block of directions that switch on together.",
  beats: [
    "A ring of dots. Each dot is an activation that expresses one and the same feature, with different values. The feature needs two dimensions: its values go around a circle, they do not lie on one line. Think of the days of the week placed around a clock face.",
    "Pink arrows from the centre: the decoder directions of a standard SAE. Each latent has one direction and a non-negative strength, so one latent covers only the piece of the ring near its arrow. To cover the whole ring you need many arrows. That is feature splitting. The formula says how many: the smaller the allowed error ε and the higher the feature's dimension d, the more latents.",
    "The arrows are gone. A mint plane now holds the whole ring: one latent of SASA. It is a block of r directions that are on or off as a group. Inside the block the point may sit anywhere. If the block size r is at least the feature dimension d, one block is enough for the feature.",
    "Inside the frame: a proven lower bound for standard SAEs, a proven upper bound for SASA, and experiments on LLMs. Outside: how large the gains are, and how to choose the block size."
  ],
  parts: [
    ["TOY EXAMPLE · ONE FEATURE, TWO DIMENSIONS", "A drawn example of a feature with intrinsic dimension 2: all its activations lie on a circle in a plane of activation space.", 0],
    ["FEATURE SPLITTING", "One concept ends up as many SAE latents that each cover a part of it. Here it is forced by geometry, not by dictionary size alone.", 1],
    ["needs Ω((1/ε)^(d−1)) 1-D latents", "The lower bound. ε is the reconstruction error you accept, d the feature's dimension. Ω means \"at least this order\".", 1],
    ["ONE SUBSPACE LATENT", "A SASA latent: a learned block of decoder directions with one shared gate. Sparsity counts active blocks, not single directions.", 2],
    ["block size r ≥ feature dimension d", "The condition of the upper bound: a block with r directions can hold a feature of dimension d when r is not smaller.", 2],
    ["LESS SPLITTING · NO NUMBERS IN ABSTRACT", "The empirical claim: less feature splitting, better monosemanticity and interpretability, cheaper training.", 2]
  ],
  asks: [
    ["How does SASA choose which blocks are on?", "With Top-s group gating: for each input only the s blocks with the largest response stay active. It is TopK on blocks. A trace-norm penalty pushes each block to use as few of its r directions as it needs."],
    ["Why can two directions of a normal SAE not span the circle?", "SAE activations are non-negative and sparsity punishes using several latents at once. So the cheap solution is one latent per arc of the circle, each pointing at its arc. That gives many near-copies."],
    ["How do I read a subspace latent?", "Not with one list of top examples. You look at where inputs fall inside the block, for example the angle on the circle. That is more work, but it keeps the structure the feature really has."]
  ],
  gaps: "which LLMs, the block sizes used, how splitting was measured, and every empirical number."
}

});

RUSH.context({

"151283": {
  plain: "The models here are robot policies, not chat LLMs. A vision-language-action model (VLA) takes a camera image and an instruction and outputs motor commands. You can train an SAE on its hidden states, but how do you label a feature when the output is motion, not words? This paper labels features by events in the robot's behaviour, such as the moment of grasping, and then tests the features by intervening while the robot acts.",
  beats: [
    "Left: the path of the robot's gripper through space during one task, with a dot moving along it. This is all you observe of the behaviour. Right: the beam is the hidden state of the policy at one moment, and the prism is an SAE trained on those states. Its latents have no names yet. There are no top-activating texts to read.",
    "Three gold dots appear on the path: reach, grasp, place. They come from clustering keyframes of the gripper within a task, using the camera image, the robot state and the time. Each cluster is an event. Then every SAE latent is checked: at which events does it fire? One latent lights up in mint. It fires at grasp.",
    "That latent is now crossed out: ablated during a live run. From the grasp point on, the path leaves the old line and goes red. The behaviour changes. This is the causal test, and features picked by their events give the strongest such effects.",
    "Inside the frame: OpenVLA and π0.5, in simulation, plus one study on a real robot. Outside: effect sizes, and how strongly you can intervene safely. The abstract warns that strong edits break behaviour in unsafe ways."
  ],
  parts: [
    ["GRIPPER PATH · TOY EXAMPLE", "The trajectory of the end-effector, the robot's hand, over one episode. Drawn by hand for the film.", 0],
    ["SAE ON POLICY STATE", "A sparse autoencoder on hidden activations of the VLA policy. One activation per time step of the robot.", 0],
    ["reach / grasp / place", "Behavioural events: clusters of gripper keyframes found from visual, state and temporal cues. A VLM can add a text note to each, optionally.", 1],
    ["fires at grasp", "A feature whose activation is concentrated on one event. Features are ranked by this event grounding.", 1],
    ["ablated", "The feature is switched off inside the policy while it controls the robot.", 2],
    ["behaviour changes", "The effect on the closed-loop run: the path after the intervention differs from the normal one.", 2],
    ["OpenVLA · π0.5 · simulation + one real-robot study", "OpenVLA outputs actions as tokens. π0.5 outputs continuous chunks of actions. The method was tried on both.", 3]
  ],
  asks: [
    ["What does \"closed-loop\" mean here?", "The robot acts, the world changes, the camera sees the new state, the policy acts again. A small change early can grow over the episode. So you must run the whole episode to see what an edit does, and that is expensive."],
    ["How is this different from autointerp on an LLM?", "Autointerp names a feature from the texts where it fires. Here a feature is named from the moments in the task where it fires. The event plays the role of the text context."],
    ["Does the SAE work well as a control handle?", "Only in part. The abstract calls it a sparse but imperfect basis for intervention. How usable it is depends on the architecture and on where in the model you intervene."]
  ],
  gaps: "which layer the SAE reads, the tasks, how the ranking score is defined, and all effect sizes."
},

"151749": {
  plain: "This is about audio encoders, not LLMs: models that turn sound into vectors, later used frozen for tasks like sound tagging, music labelling or speech recognition. The habit is to take the output of the last layer. This paper probes every layer of many encoders on many tasks and shows the last layer is often the wrong one. If an earlier layer is enough, the layers above it can be cut off.",
  beats: [
    "The slabs are the layers of an audio encoder with frozen weights, the columns are frames of an audio clip. The violet dot at the top marks the usual practice: read the representation at the final layer and train a small classifier on it.",
    "Now a readout is tried at every layer of the same column. For each layer a probe is trained on a task and scored. One middle layer lights up in mint: the best readout. The paper looks for the earliest layer that still holds what the task needs. Which layer wins here is only a drawing.",
    "The two layers above get pink crosses: prunable. If you read at the mint layer, the later blocks are not needed for this task. The big pink number is the price of the habit: in about half of all encoder-task pairs the final layer is at least 10 points worse than the best layer.",
    "Inside the frame: frozen encoders on sound, music and speech benchmarks. Outside: fine-tuned encoders and generative audio models. One exception is in the caption: tasks about emotion in speech often do need the late layers."
  ],
  parts: [
    ["FROZEN AUDIO ENCODER", "A pretrained model for audio, weights fixed. The paper covers three pretraining types: audio-text, supervised speech recognition, and masked or denoising self-supervision.", 0],
    ["♪", "One frame of the input audio, the audio counterpart of a token.", 0],
    ["final-layer readout", "The default: use the last layer's activations as the features for a downstream task.", 0],
    ["best readout", "The layer whose activations give the best probe score for a task. It is often not the last one.", 1],
    ["prunable", "Blocks above the chosen layer. They can be removed for this task, which saves compute.", 2],
    ["≥10 points", "The loss in task score from using the final layer in place of the best layer, in about half of the settings.", 2],
    ["LARGEST GAPS: 24–38 POINTS", "The worst single cases of final layer against best layer.", 2]
  ],
  asks: [
    ["Is this more than layer-wise probing?", "The probing is standard. What is added is the breadth, the goal of pruning, and a label-free way to pick the layer, called QuickLayer. It uses geometry only: isotropy and participation ratio of the activations."],
    ["Why is the last layer worse?", "A common explanation: the last layers are shaped by the pretraining objective, for example predicting text. A task like sound events may need acoustic detail that those layers have already thrown away."],
    ["Where is the mechanistic part?", "On the chosen layers the authors also run SAEs, transcoders, steering and feature ablation, to check that the readout is stable and localised. The abstract lists these without results."]
  ],
  gaps: "which encoders and benchmarks, how QuickLayer combines its two measures, and the SAE and transcoder findings."
},

"152493": {
  plain: "Some newer SAEs claim to learn concept hierarchies: \"poodle\" under \"dog\" under \"animal\". But there is no agreed test for what a good hierarchy is. This paper takes requirements from classical taxonomy research and turns them into a test. Applied to SAEs on vision models, the test shows the hierarchies are damaged by feature absorption. The data is images, not text.",
  beats: [
    "Left: an image of a dog, drawn as a grid. It goes through a vision model (not drawn), the beam is that model's activation, and the prism is an SAE on it. Two latents fire, with made-up names: \"dog\" and its parent \"animal\". This is how a hierarchy should behave: the general concept is on whenever the specific one is.",
    "A new image: a poodle. The latent \"poodle\" fires and \"animal\" fires. But \"dog\" is crossed out: silent. A poodle is a dog, so this breaks the rule the caption states: a parent feature must fire whenever its child fires.",
    "Right: the required hierarchy as a chain, animal above dog above poodle. The link between dog and poodle is red and dashed: absorbed. The \"poodle\" feature has taken over the dog part of the signal for poodle images, so \"dog\" no longer fires there.",
    "Inside the frame: current SAE approaches on visual data. Outside: SAEs on language models, and a training method that avoids absorption. The abstract gives no numbers."
  ],
  parts: [
    ["IMAGE: A DOG", "A test image. The grid is a placeholder for the picture.", 0],
    ["VISION SAE · TOY EXAMPLE", "An SAE trained on activations of a vision model. The abstract does not name the model or the SAE variants. Feature names are invented.", 0],
    ["animal / dog", "A general feature and a more specific one. In a correct hierarchy the set of inputs for \"dog\" lies inside the set for \"animal\".", 0],
    ["IMAGE: A POODLE", "A more specific case of the same class. It should activate poodle, dog and animal together.", 1],
    ["dog: silent", "The parent latent stays at zero on an input where its child fires. This is hard absorption.", 1],
    ["REQUIRED HIERARCHY", "The generalisation chain that the features should respect, from general at the top to specific at the bottom.", 2],
    ["absorbed", "The child feature's direction has taken in the parent's direction. Hard form: the parent is off. Soft form: the parent fires, but weaker.", 2]
  ],
  asks: [
    ["Why does an SAE do this at all?", "Sparsity rewards it. Firing \"poodle\" alone costs one active latent. Firing \"poodle\" and \"dog\" costs two for the same reconstruction. So training moves the dog direction into the poodle feature."],
    ["What is the soft form?", "The parent does not go fully silent, it only fires less on the child's inputs. A yes-or-no check misses this. The paper reports it harms the hierarchy in the same way."],
    ["Does this apply to my LLM SAEs?", "Absorption was first described on LLM SAEs, so most likely yes. But this protocol was only run on vision SAEs. That is the paper's own stated limit."]
  ],
  gaps: "which vision models and SAE types, the full list of requirements, and how soft absorption is scored."
},

"152613": {
  plain: "You want three things from an SAE: low reconstruction error, few active latents, and one meaning per latent. This paper argues you cannot have all three, and writes it as a tradeoff from information theory. Rate is how many latents fire. Distortion is the reconstruction error. In a toy model the authors prove that forcing monosemantic latents raises both, and that how polysemantic the best SAE is depends on the training data.",
  beats: [
    "Left: a toy SAE. Its input is built from two known features, A and B. One latent fires, in pink, for both: it is polysemantic. Right: three bars for this SAE. Rate is low, distortion is low, and the pink bar, polysemanticity, is high. The SAE is efficient and correct but not readable.",
    "Now the SAE is forced to give A and B their own latents: two mint latents fire where one did before. The bars move. Polysemantic drops and turns mint. Rate and distortion both go up. That is the tradeoff: clean latents are paid for with more active latents and more error. The heights are schematic.",
    "Bottom left: the training data as two rows of dots. A dot is lit when that feature is present in a sample. Gold marks samples where A and B are present together. The more often features occur together, the more the optimal SAE merges them into one latent. So the amount of polysemanticity is set by the data.",
    "Inside the frame: proofs and experiments on toy models, and a comparison of proxy metrics on SAEs of real LLMs. Outside: the tradeoff curve measured in a real LLM, and a polysemanticity metric that works without ground truth."
  ],
  parts: [
    ["A and B", "The input to the toy SAE: data generated from known ground-truth features. Two of them are named A and B.", 0],
    ["SAE · TOY MODEL", "A sparse autoencoder trained on synthetic data where the true features are known, so polysemanticity can be measured exactly.", 0],
    ["A + B", "One latent that responds to two different true features.", 0],
    ["RATE", "From rate-distortion theory: the cost of the code. Here, how many latents are used to describe an input.", 0],
    ["DISTORTION", "The reconstruction error between the SAE output and its input.", 0],
    ["POLYSEMANTIC", "The degree to which latents respond to more than one true feature.", 0],
    ["TRAINING DATA · GOLD = A AND B TOGETHER", "Samples over time. Co-occurrence of features in the data is what decides if the best SAE merges them.", 2]
  ],
  asks: [
    ["Why does merging A and B help the SAE?", "If A and B mostly appear together, one latent for \"A and B\" describes those samples with one active unit and little error. Two separate latents need two units for the same samples. The loss prefers the merged one."],
    ["What does \"polysemanticity is a data problem\" mean for me?", "A new architecture or loss alone will not remove it. If features co-occur in your activation dataset, the optimum is polysemantic. You would have to change the data mix, or accept a higher rate and error."],
    ["How does this relate to superposition?", "Different level. Superposition is about the LLM packing many features into few dimensions. This is about the SAE on top: even with enough latents, the sparse objective can prefer shared latents."]
  ],
  gaps: "the exact toy assumptions, the formal polysemanticity measure, and which proxy metrics did well on LLM SAEs."
},

"152999": {
  plain: "The model here is a music foundation model, not a text LLM. An SAE on it gives many features about pitch, each found alone. But musical concepts come in families: a C major chord and a D major chord are the same thing moved up. This paper uses that. It feeds the model the same music shifted in pitch, and links the SAE features that replace each other under the shift. The linked features form closed chains, called orbits.",
  beats: [
    "Twelve dots in no order. Each is one SAE feature of a music model that responds to something about pitch. An SAE gives them as a list with no relations. You would have to name each one by listening to its examples.",
    "Gold arrows now join the dots into a ring. Each arrow is one measurement: take an input, shift it up by one semitone (the smallest step on a piano), and see which feature is active in place of the first one. Doing this for every feature orders them. The arrangement into a neat circle is the film's drawing of that order.",
    "The dots get names: C, C♯, D and so on around the ring. Only the gold one, C, was named by a person with a few examples. The others follow by counting arrows. The big number: 12 transpositions of one chord form one ordered orbit, because after 12 semitone steps you are back at the same note name.",
    "Inside the frame: two music foundation models, with orbits for chords, keys and melodic patterns. Outside: rhythm and timbre, and symmetries in other domains. No numbers in the abstract."
  ],
  parts: [
    ["SAE PITCH FEATURES · TOY EXAMPLE", "Latents of an SAE on a music model's internal activations that respond to pitch content. Twelve are drawn as an example.", 0],
    ["+1 semitone", "Pitch transposition by the smallest step. The input pair is the same music, once as it is and once shifted.", 1],
    ["C … B", "The 12 pitch classes of Western music. After B comes C again, one octave higher.", 2],
    ["12", "The number of transpositions before a chord returns to the same note names. So an orbit under semitone shifts has 12 members.", 2],
    ["TRANSPOSITIONS OF ONE CHORD · ONE ORDERED ORBIT", "Orbit, a term from group theory: all the things you reach from one start by applying the same transformation again and again.", 2],
    ["GOLD = NAMED ANCHOR", "The few features a human labels directly. The rest of the family gets its labels from its position in the orbit.", 2]
  ],
  asks: [
    ["What is \"multi-view SAE alignment\"?", "The two views are the original input and the pitch-shifted one. Both go through the model and the SAE. Alignment means finding which features in one view correspond to which in the other. The exact objective is not in the abstract."],
    ["Could I do this for an LLM?", "If you have a transformation of the input with a known structure. For example shift every weekday in a text by one day, or every number by one, and check if the features move in a cycle."],
    ["Why is an orbit better than twelve separate features?", "It is a stronger test of understanding. Twelve features could be twelve memorised patterns. A closed, ordered chain shows the model represents the relation between them."]
  ],
  gaps: "which two music models, the alignment method, how orbit quality is scored, and how often orbits fail to close."
},

"153114": {
  plain: "A normal SAE is trained on one layer of the LLM. Every token is read at that layer, also when the information that drives the prediction for that token sits somewhere else. ScopeSAE first asks, for each prediction, which hidden state matters most for it, using gradients. Then it trains one SAE on those chosen states. Result: put the SAE's reconstruction back into the model and the next-token loss is lower than with the original activation.",
  beats: [
    "The slabs are the layers of an LLM, the columns are tokens of a made-up sentence. One slab is lit violet across all tokens: a per-layer SAE. It reads every token's residual vector at this one depth.",
    "The violet slab is gone. In each column a mint dot sits at a different height. For each token, gradient-based attribution scores how much each layer's state influences the model's prediction, and the top one is taken. The SAE is trained on these states, so its training data mixes layers. The heights shown are invented.",
    "Right: two bars for next-token loss, lower is better. Violet: the model run as normal. Mint: the model run with the chosen states replaced by the SAE's reconstructions. The mint bar is lower. Normally an SAE reconstruction makes the loss worse. The heights are schematic.",
    "Inside the frame: next-token prediction, interventions, and a control where a normal SAE is fine-tuned with a KL loss. Outside: how large the drop is, and whether these features help circuit analysis. No model is named."
  ],
  parts: [
    ["TOY EXAMPLE", "A made-up sentence on a stand-in LLM of six layers.", 0],
    ["per-layer SAE", "The standard setup: one SAE for one layer, applied to every token at that layer.", 0],
    ["read here", "The state that ScopeSAE picks for this token: the one with the highest normalised gradient attribution to the prediction.", 1],
    ["NEXT-TOKEN LOSS · SCHEMATIC", "Cross-entropy of the model's next-token prediction. The standard way to test an SAE: splice its output into the model and see how much the loss changes.", 2],
    ["ORIGINAL", "The loss of the unmodified model.", 2],
    ["RECONSTRUCTED", "The loss when the selected activations are replaced by SAE reconstructions. Lower than the original: the paper calls this reconstruction-better-than-original.", 2],
    ["LOWER IS BETTER", "A smaller cross-entropy means the model predicts the next token better.", 2]
  ],
  asks: [
    ["How can a reconstruction beat the original?", "My reading: the SAE keeps the part of the state that helps prediction and drops the rest, like a filter. The abstract attributes the effect to the prediction-relevant subspace, and says the KL fine-tuning control rules out the architecture as the cause."],
    ["Is this one SAE for the whole model?", "That is what \"model-scope\" suggests: one dictionary over states taken from many layers. This is different from a crosscoder, which reads all layers at once for every token."],
    ["What is the catch?", "A feature no longer belongs to a fixed layer, so tools that assume one hook point need changes. And picking the states needs a gradient pass per prediction."]
  ],
  gaps: "which LLMs, whether the picked state can sit at another token position, the attribution formula, and the size of the loss drop."
},

"153497": {
  plain: "Matryoshka training is a known fix for feature absorption in SAEs: the first few latents must already reconstruct the input alone, so broad features end up at the front. Transcoders are the SAE-like dictionaries used for circuit tracing: they read the MLP input and predict the MLP output. This paper asks if the Matryoshka fix also works for transcoders. On Gemma-2-2B it does not.",
  beats: [
    "The prism is a dictionary trained the Matryoshka way. The mint brackets on the right are the nested prefixes: the first few latents, then a longer prefix, then all. Each prefix must do the job alone, which pushes broad features to the front and specific ones to the back. The violet label on top says this is an SAE: it rebuilds the same activation it reads.",
    "The label turns gold: now the same recipe is trained as a transcoder. The input is what goes into an MLP layer, the target is what comes out of it. Input and target live in two different spaces. Everything else is the same: nested prefixes, same sizes.",
    "Right: absorption, lower is better, in two settings. Left pair, same space: Matryoshka (mint) is below BatchTopK (violet), as known from SAEs. Right pair, MLP input to output: Matryoshka (pink) is above BatchTopK. The protection is gone. The heights are schematic.",
    "Inside the frame: MLP transcoders of Gemma-2-2B, one training recipe, 16k latents in the main comparison. Outside: other models and sizes, and a changed prefix loss that would repair it."
  ],
  parts: [
    ["MATRYOSHKA DICTIONARY", "A dictionary trained with several reconstruction losses at once, one for each prefix of the latent list. Named after the nested Russian dolls.", 0],
    ["NESTED PREFIXES", "The first k latents for a few growing values of k. Each prefix alone must reconstruct the target.", 0],
    ["broad / specific", "Early latents must explain the most with the least, so they become general. Later ones add detail.", 0],
    ["SAE: ACTIVATION → SAME ACTIVATION", "Input and target are the same vector. The setting where Matryoshka is known to reduce absorption.", 0],
    ["TRANSCODER: MLP INPUT → MLP OUTPUT", "The dictionary replaces the MLP: sparse features of the input predict the output. Two hook points, two spaces.", 1],
    ["SAME SPACE / MLP IN→OUT", "The control and the real case. The control removes the map between spaces, and the Matryoshka advantage returns.", 2],
    ["MINT/PINK = MATRYOSHKA · VIOLET = BATCHTOPK", "BatchTopK is the plain baseline: keep the top activations over a batch, with no nesting.", 2]
  ],
  asks: [
    ["Why does the fix fail for transcoders?", "The paper calls it hierarchy misalignment. The prefix loss rewards latents that best predict the target, the MLP output. So the early latents organise around output directions, not around broad concepts of the input. Absorption is about the input side."],
    ["Does the hierarchy at least form?", "Yes. Reconstruction improves as later groups are added, so the prefixes are real. It is a hierarchy of the wrong thing for interpretability."],
    ["How is absorption measured here?", "With the first-letter test: does a feature for \"starts with s\" fire on all such tokens, or have specific word features taken some over. The abstract also reports FVU, the fraction of variance left unexplained."]
  ],
  gaps: "the absorption numbers behind the bars, which MLP layers, the group sizes, and whether other dictionary sizes agree."
}

});
