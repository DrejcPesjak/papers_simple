"use strict";
/* Group 2: the words beside the films of scenes/g2.js. See SCENES.md, "The words beside the film". */
RUSH.context({

"154946": {
  plain: "The model here is a contrastive vision-language model such as CLIP, not an LLM. It turns an image or a caption into one embedding vector. The authors run PCA on many such embeddings and ask which principal components hold which level of meaning. The first few components hold the broad classes (dog or car). The later components hold the fine differences (poodle or beagle).",
  beats: [
    "Left: each dot is one embedding, drawn flat. Four clumps: poodle and beagle (violet, both dogs), sedan and truck (blue, both cars). Right: the bars are the principal components of the whole set of embeddings, sorted. RANK 1 is the direction with the most variance, HIGH RANK the least. Bar height is variance. Both halves are a made-up example.",
    "The three gold bars are kept, all others are set to zero. So every embedding is projected onto the three leading directions only. On the left the dots move: poodle falls onto beagle, sedan onto truck. The dog pair and the car pair stay far apart. The broad classes live in the leading components.",
    "Now the opposite. The three leading bars are red: removed. The gold rest is kept. On the left the four clumps are separate again, but dogs and cars no longer sit on two sides. All four are close together. The mint label is a second result: a compact subspace without the high-rank tail agrees with human judgments better than the full embedding.",
    "Inside the frame: contrastive models and datasets with a taxonomy (class, subclass). Outside: generative vision-language models, and concepts that do not form a tree."
  ],
  parts: [
    ["VLM EMBEDDING SPACE · TOY EXAMPLE", "Output vectors of a contrastive vision-language model (CLIP type): one vector per image or text. The abstract does not name the models. The four clumps are invented.", 0],
    ["PRINCIPAL COMPONENTS · SCHEMATIC", "PCA directions of the set of embeddings, sorted by variance. The bar heights are drawn, not measured.", 0],
    ["RANK 1 / HIGH RANK", "Rank is the index of a component after sorting. Rank 1 has the most variance. \"Low-rank\" in the paper means the first few components.", 0],
    ["KEEP ONLY THESE", "Project each embedding onto the leading components and drop the rest. Then run retrieval with the shortened vectors.", 1],
    ["COARSE SPLIT KEPT · FINE SPLIT LOST", "Retrieval of broad classes still works. Retrieval of fine classes gets worse.", 1],
    ["REMOVE THESE", "Project the leading components out and keep the rest. The abstract category structure breaks, the fine one survives.", 2],
    ["COMPACT LOW-RANK SUBSPACE", "Leading components kept, high-rank residual cut. Its structure is compared with human abstraction behaviour. Which human data is not in the abstract.", 2]
  ],
  asks: [
    ["How is this different from an SAE on the embedding?", "PCA gives orthogonal directions sorted by variance, with no sparsity. You do not get one feature per concept. You get a ladder: the first steps for broad classes, later steps for fine ones."],
    ["What do I do with the result?", "Rank-selective routing. For a coarse query, search only in the leading components. For a fine query, use higher ones. The abstract says retrieval improves when the subspace matches the level of the query."],
    ["Why would variance order match abstraction?", "Broad classes split the data into a few large groups, and that is where most variance is. Fine differences move a point only a little inside its group. This is my reading; the abstract reports the pattern and does not explain it."]
  ],
  gaps: "which models and datasets, how many components count as leading, and where the human judgments come from."
},

"153037": {
  plain: "The model here is AION-1, a transformer foundation model for astronomy, not an LLM. Its input tokens are measurements of a galaxy: brightness in a few colour bands (photometry) and the image. The task is redshift: how much the light is stretched towards red, which tells the distance. The authors study two attention heads of the first block with probes, ablation and patching. The head that looks meaningful has no effect. The head that looks empty does the work.",
  beats: [
    "The glass slabs are the layers of the AION-1 encoder. The columns g, r, i, z are four colour bands: one brightness number per filter. The fifth column is the image of the galaxy. Right: a dusty galaxy. Dust makes a galaxy look redder, so from the colour bands alone the redshift estimate is biased (pink). With the image added (mint column) it is corrected.",
    "Layer by layer probing shows the gain from the image appears in the first block, the bottom slab. Two heads of that block are marked. Head A (violet): a linear probe on it reads classical photometric features well. Head B (gold): the probes that were tried find nothing special. Where the two dots sit on the columns is schematic. A head is not tied to one token.",
    "Ablation. Each head gets cut. Cut head A: the output stays right, \"no effect\". Cut head B on dusty galaxies: the gain from the image is lost, the image column turns red and the output is \"biased\". The red label: the dust bias is now larger than in the run that never saw the image.",
    "Inside the frame: one model, one task, two heads of block 1. Outside: all other heads, and what head B computes. The authors cannot say if it is a known astronomy relation or a new one."
  ],
  parts: [
    ["AION-1 · ENCODER", "A multimodal transformer trained on astronomy data. Here it gets photometry and an image and predicts redshift.", 0],
    ["g / r / i / z", "Broadband photometry: the total brightness of the galaxy through colour filters, from green to near infrared. The film draws four bands. The abstract does not list them.", 0],
    ["image", "A picture of the galaxy. It shows shape and extent, which a few brightness numbers cannot.", 0],
    ["DUSTY GALAXY", "Dust absorbs blue light, so the galaxy looks redder. A far galaxy also looks redder. From colours alone the two get confused: attenuation bias.", 0],
    ["HEAD A · probe: strong", "Attention head in block 1. It linearly encodes classical photometric features, and its image output follows a radial gradient.", 1],
    ["HEAD B · probe: none", "Second head in block 1. No distinctive probe signature for the photometric-redshift operations the authors tested.", 1],
    ["no effect / gain lost", "Result of ablation and activation patching. Head A: prediction unchanged. Head B: the advantage of adding the image disappears.", 2]
  ],
  asks: [
    ["Is this the probe versus patching lesson from LLMs?", "Yes, on a science model. A clean probe result shows that information is present in a head. It does not show that the prediction uses it. Here the readable head is causally idle and the unreadable one carries the effect."],
    ["How is this interpretability of LLMs?", "It is not an LLM, but it is a transformer and the tools are the ones you use: layerwise probes, head ablation, activation patching. The tokens are measurements instead of words."],
    ["What does head B do with the image?", "Unknown. Removing it brings the dust bias back, so the authors say it implements a correction for attenuation bias. Their probes for known astronomy operations did not find how."]
  ],
  gaps: "which photometric features head A encodes, the size of the redshift gain, and what head B attends to."
},

"149518": {
  plain: "Causal abstraction asks: does the network implement a given algorithm? DAS (Distributed Alignment Search) tests this by learning a subspace of the residual stream and swapping it between two inputs. If the output changes as the algorithm predicts, the subspace counts as the variable. This paper shows the test can pass for a wrong reason. DAS can join a direction that only reads the input with an unrelated direction that only moves the output.",
  beats: [
    "Left: each dot is a residual stream vector for one sentence, drawn flat. Violet dots: the subject is singular. Blue: plural. The violet arrow \"reads the subject\" is a direction along which the two groups separate, like a probe direction. Right: the toy prompt. The subject is \"keys\", so the output is \"are\". The hypothesis to test: one variable carries the number from subject to verb.",
    "The gold arrow is a second direction. It has nothing to do with the subject. Writing along it pushes the output to one verb form, like a steering vector. The pink curve is the DAS alignment map: a learned linear map that defines which subspace gets swapped. Training it can wire the read direction to the steer direction.",
    "The interchange intervention: take the subspace value from a singular sentence and put it into the plural one. The output flips from \"are\" to \"is\", as the algorithm predicts. TEST PASSED. The pink label says what was found: not one variable used by the network, but two unrelated directions joined by the map. The authors call this a parasite feature.",
    "Inside the frame: DAS with linear maps, on agreement and on two-digit addition. Outside: other causal-abstraction methods, and a test that would rule parasites out."
  ],
  parts: [
    ["RESIDUAL SPACE · TOY EXAMPLE", "Activations at one layer and token, shown as points. The two clumps and all arrows are invented for the picture.", 0],
    ["singular / plural", "Sentences grouped by the grammatical number of their subject.", 0],
    ["reads the subject", "A direction that discriminates the input feature: project on it and you can tell singular from plural. It does not have to affect the output.", 0],
    ["moves the verb", "A direction that steers the output to one verb form when you write to it. It does not have to encode the subject.", 1],
    ["DAS alignment map", "Distributed Alignment Search trains a linear map, usually a rotation, so that swapping some of the rotated coordinates between two runs gives the output the algorithm predicts.", 1],
    ["INTERCHANGE INTERVENTION", "Run input A, replace the chosen subspace with its value from input B, and check that the output is what the algorithm says for this mixed case.", 2],
    ["PARASITE FEATURE", "The paper's name for the false positive: a read direction and a steer direction that the method combined into one \"variable\".", 2]
  ],
  asks: [
    ["Why does the swap work if the directions are unrelated?", "The swap needs two things. The value copied from input B must say singular or plural, and writing it must move the verb. The read direction gives the first, the steer direction the second. The learned map connects them."],
    ["Is this the subspace patching illusion I know?", "It is close: an optimised subspace can switch on a pathway that normal inputs never use. Here the point is made for causal abstraction, with theory and two tasks. The link to that earlier work is my remark, not from the abstract."],
    ["What should I do when I use DAS?", "The abstract gives a warning, not a fix. One check you can run: does the found subspace split into a part that only reads and a part that only writes? That check is the idea at the end of the film, not a result of the paper."]
  ],
  gaps: "which models and layers, how often DAS lands on a parasite, and whether non-linear maps behave the same."
},

"148536": {
  plain: "The models are large vision classifiers, not LLMs. You know crosscoders for model diffing: one dictionary over two models at one layer. You know cross-layer transcoders (CLTs): features that read one layer and write to later ones, the base of attribution graphs. This paper joins the two. One CLT is trained across layers and across two models at once. Then the circuit for a class can be compared between the models feature by feature.",
  beats: [
    "A graph, bottom to top. The bottom node is the input image. The two top nodes are the outputs: model A says rabbit, model B says rabbit. The nodes in between are transcoder features, the lines are connections between them. The left chain (violet) is used only by model A, the right chain (blue) only by model B. The nodes in the middle are still faint.",
    "The middle nodes turn mint: UNIVERSAL FEATURES. One transcoder was trained on both models, so one feature can serve both. Two mint paths run up from the image through the shared features. One ends at \"A: rabbit\", the other at \"B: rabbit\". The picture has a handful of nodes; the paper speaks of a few hundred shared features per pair.",
    "The side features get a red cross: dropped. Only the shared features carry the signal, and both models still classify nearly as well as with their full circuit: 89–98%. The gold dot that jumps from A to B is the second result, model surgery: a class is moved from model A into model B through the shared features, with no gradient step in B.",
    "Inside the frame: pairs of vision models, circuits for single classes. Outside: language models, and more than two models at once."
  ],
  parts: [
    ["image", "The input photo. Both models get the same one.", 0],
    ["A: rabbit / B: rabbit", "The class outputs of the two vision models. The abstract says \"standard large vision models\" and does not name them.", 0],
    ["MODEL A ONLY / MODEL B ONLY", "Features in the pruned class circuit of one model and not of the other. In the paper many of them are still shared features, only kept by one model's circuit.", 0],
    ["UNIVERSAL FEATURES", "Latents of the joint transcoder, the Universal Circuit (UC), that both models have. The mint ones are in the class circuit of both.", 1],
    ["89–98%", "Classification accuracy with only the shared features, as a share of what the full circuit reaches. Holds in both models.", 2],
    ["MODEL SURGERY", "A class is transferred from one model to the other through the shared features. No gradient steps in the receiving model.", 2]
  ],
  asks: [
    ["How is this different from a crosscoder?", "A crosscoder compares what two models represent at one layer. This is a transcoder across layers and models, trained with a sparsity loss and an output-fidelity loss. So you compare the path of computation to a class, not one depth."],
    ["What is a class circuit here?", "The transcoder features and connections that are enough to produce one class output, after the rest is pruned away. The abstract does not give the pruning rule."],
    ["Does this work for LLMs?", "Not tested. Everything is on pairs of vision classifiers. The same construction could be trained on two LLMs, but that is outside the paper."]
  ],
  gaps: "which vision models, which layers, how circuits are pruned, and how the class transfer is done step by step."
},

"151180": {
  plain: "A multimodal LLM (MLLM) is a language model that was adapted to take images: here LLaVA-MORE and PaliGemma 2. The question is model diffing: which features did the multimodal training change? The authors train one SAE on the base language model and one on the multimodal version, compare them, and get a short list of changed features. Removing those features hurts only the matching task. Steering them helps a little.",
  beats: [
    "The beam on the left is a hidden state of the multimodal LLM (\"MLLM state\"). The prism is the multimodal SAE trained on such states. The dots on the right are its latents. The violet dots are latents that also exist in the SAE of the base language model. Multimodal training did not change those. In the picture most latents are of this kind.",
    "The violet latents go quiet. Three latents are singled out: the ones that differ between the two SAEs. Their names stand for the three behaviours tested: safety attack, OCR (reading text in an image) and spatial (where things are in the image). Then the three get a red cross. Their directions are removed from the hidden state while the MLLM runs.",
    "The bars show how much each score drops after the removal. Spatial tasks −12%, OCR −17%: here a drop means the model got worse at that task. ATTACKS −24% is the attack success rate, so this drop is good: fewer image jailbreaks succeed. The violet bar is general visual question answering. It does not move, so the features are specific.",
    "Inside the frame: two model families and three task areas. The line below gives the weaker result: steering the features adds only a few points over a standard single-layer steering baseline."
  ],
  parts: [
    ["MLLM state", "A hidden state of the multimodal LLM, the input of the SAE. Which layer and which token positions is not in the abstract.", 0],
    ["MULTIMODAL SAE", "An SAE trained on activations of the multimodal model while it processes images and text.", 0],
    ["SAME AS THE BASE LM'S SAE", "Latents that have a match in a second SAE, trained on the language model before it was adapted for vision.", 0],
    ["CHANGED BY MULTIMODAL TRAINING", "Latents with no close match in the base SAE, found by diffing the two SAEs. The abstract does not give the matching rule.", 1],
    ["safety attack / OCR / spatial", "Task-specific features. Selected by \"per-token contrastive firing\": compare on which tokens a latent fires for task prompts and for control prompts.", 1],
    ["DROP AFTER REMOVING THE FEATURES (AVERAGE)", "Task score with the feature directions ablated, compared with the unchanged model. Averaged over the tests of each area.", 2],
    ["ATTACKS = attack success rate", "Share of multimodal jailbreak attempts that get a harmful answer. Lower is safer.", 2],
    ["VQA", "Visual question answering, the general benchmark used as a control. No change after the ablation.", 2]
  ],
  asks: [
    ["Why two SAEs and not one crosscoder?", "The abstract only says that a base-LM SAE is diffed against its multimodal counterpart. A crosscoder would be the other standard way. Why they chose two SAEs, and how features are matched between them, is not stated."],
    ["What is per-token contrastive firing analysis?", "My reading: run prompts with and without the behaviour, record for every token which latents fire, and keep the latents that fire in one set only. Ablation then tests if they are causal. The abstract gives no more detail."],
    ["Is the steering result strong?", "No. The gain over the steering baseline is a few points on average. The ablation is the stronger evidence: the target tasks drop and VQA does not."]
  ],
  gaps: "the layer, the SAE size, how features are matched between the two SAEs, and the steering strength."
},

"151630": {
  plain: "Normal SAE steering picks one feature and amplifies it at every token. This paper trains a small reinforcement learning policy that chooses, at every generated token, which single SAE feature to amplify. The reward is task success, for example a correct MMLU answer. The list of choices is then read as an explanation: which feature mattered at which token. The LLMs are Gemma-2 2B and Llama-3.1 8B.",
  beats: [
    "The slabs are the layers of the LLM. The columns t1 to t5 are the tokens it generates. The gold slab with \"one fixed vector\" is the usual way: the same steering vector is added at one layer, for every token. The question of the film: what if the useful feature is a different one from token to token?",
    "Right: the RL POLICY box. At each generation step it outputs the id of one SAE feature. A gold dot flies to the middle layer of that token: the feature is amplified there. Above each column you read the choice: f12, f7, f12, f31, f7. This row is the intervention trace; the ids are made up. The mint arrow: the task score of the finished answer is the reward that trains the policy.",
    "Column t4 turns mint: a BRANCH POINT. At this token the choice of feature changes the final outcome. At the other tokens it does not. Top right is a second result, on transfer between tasks. Features learned on MMLU harm GSM8K (red arrow). Features learned on GSM8K do not harm MMLU (white arrow).",
    "Inside the frame: two models, five benchmarks, one feature per step. Outside: how large the accuracy gain is, and actions that amplify several features at once."
  ],
  parts: [
    ["LLM · GENERATED TOKENS", "Gemma-2 2B or Llama-3.1 8B while it writes an answer. Each column is one generation step.", 0],
    ["one fixed vector", "Standard steering: one direction, one layer, the same at every token.", 0],
    ["RL POLICY", "A small network trained with reinforcement learning. Input: what it can observe of the LLM at this step. Output: one SAE feature to amplify.", 1],
    ["picks 1 SAE feature", "The action is a single latent of an existing SAE at one layer. One feature per step means every step has one cause you can name.", 1],
    ["INTERVENTION TRACE · TOY EXAMPLE", "The chosen features, one per token. This is the output you interpret. f12, f7 and f31 are invented ids.", 1],
    ["task reward", "The score of the finished answer on the benchmark (MMLU, BBQ, GSM8K, HarmBench, XSTest). It is the training signal of the policy.", 1],
    ["BRANCH POINT", "A token where picking a different feature changes the outcome of the whole generation.", 2],
    ["FEATURE TRANSFER BETWEEN TASKS", "Use the features the policy learned on one benchmark while solving another. The effect is not symmetric.", 2]
  ],
  asks: [
    ["What is a POMDP and why is it used here?", "A partially observable Markov decision process: an agent acts step by step and sees only part of the state. Here a step is one generated token, the action is one feature, and the policy sees some activations of the LLM, not all of it."],
    ["How is this different from attribution or patching?", "Attribution asks which features were active for this output. Here features are tested by acting: the policy keeps those whose amplification raises the reward. That finds features that help when pushed, which may differ from the features the LLM uses by itself."],
    ["Why do they call it an SAE quality diagnostic?", "If the policy finds no single feature that raises the task score at a layer, the SAE of that layer gives poor handles for control. So the reward reached is also a score for the SAE. This is my reading of the abstract."]
  ],
  gaps: "the size of the accuracy gains, what the policy observes, the steering strength, and how Adaptive Feature Masking works."
},

"153524": {
  plain: "This is security for image classifiers (ResNet, ViT), not LLM internals. A backdoored model behaves normally until the input has a secret trigger. Then it outputs the attacker's class. Cryptographers proved that such backdoors can be undetectable, but only for artificial network types. This paper builds a similar attack on normally trained networks. The trick: use a latent direction the network already learned as the channel, so there is nothing foreign to find.",
  beats: [
    "Left: the cloud is the latent space of an image classifier. Each dot is the hidden representation of one image. Right: the toy card. A clean image gives the correct class. The same image plus a trigger, a small change that the attacker controls, gives the attacker's class. Accuracy on clean images stays almost the same, so normal testing shows nothing.",
    "The violet arrows are directions the trained network uses in its latent space. It learned them from data. One of them turns red: the backdoor channel. The trigger moves the representation along it, and that flips the class. Then the red mark is taken away on purpose and the arrow looks like the others. A defender who inspects the network cannot tell which direction is the channel.",
    "The row of boxes stands for post-training defences: methods that try to find or remove a backdoor in a finished model. Each gets a red cross. Either the backdoor survives, or the defence damages the model until it is useless. The names DEFENCE 1 to 4 are placeholders. The abstract says \"a comprehensive suite\" and lists none.",
    "Inside the frame: ResNet and ViT on standard image classification. Outside: language models, and a proof. That detection is intractable is a conjecture of the authors."
  ],
  parts: [
    ["LATENT SPACE OF AN IMAGE CLASSIFIER", "Hidden representations of images inside the network. Which layer is not stated in the abstract.", 0],
    ["clean image / image + trigger", "The trigger is a pattern added to the input that the attacker can produce. The abstract does not say what it looks like.", 0],
    ["backdoor channel", "A learned latent direction that the attack uses to carry the trigger signal to the output.", 1],
    ["WHICH ONE IS IT?", "Detection becomes a hypothesis test: do these weights come from the distribution of clean models or of backdoored models? Both distributions are unknown.", 1],
    ["POST-TRAINING DEFENCES", "Defences applied to a finished model, for example pruning, fine-tuning or reconstructing the trigger. These examples are mine; the paper's list is not in the abstract.", 2],
    ["NONE NEUTRALISES THE BACKDOOR", "No tested defence removes the backdoor and keeps the model usable.", 2]
  ],
  asks: [
    ["What does cryptographic undetectability mean?", "No efficient algorithm can tell the backdoored model from a clean one better than guessing, even with full access to the weights. It is the same type of guarantee as for encryption: breaking it would need infeasible computation."],
    ["How does this relate to interpretability?", "It is the dark side of \"features are directions\". If the backdoor is one more ordinary direction, then probes, SAEs and weight inspection see nothing unusual. If the conjecture holds, interpretability cannot serve as a backdoor detector here."],
    ["Is the undetectability proven?", "No. For the artificial architectures of earlier work it is proven. For ResNet and ViT the authors show that the attack works and resists the defences, and they conjecture that the statistical test is intractable in practice."]
  ],
  gaps: "how the channel direction is chosen, what the trigger is, which defences were run, and the attack success rates."
},

"153625": {
  plain: "A steering or probe direction lives in the hidden space of one model. Llama, Qwen and Mistral have different widths and bases, so you cannot take the cosine between their refusal directions. This paper builds shared coordinates. Feed the same anchor prompts to every model. Describe any vector by how similar it is to each anchor activation. In these coordinates the same behaviour points the same way across families, and a direction can be moved into a new model.",
  beats: [
    "Three circles on the left: the hidden spaces of Llama, Qwen and Mistral. The gold dots in each circle are the activations of the same anchor prompts, run through that model. The violet arrow in each circle is one behaviour direction of that model, for example refusal, extracted in the usual way. The arrows point differently, and that means nothing: each space has its own basis and size.",
    "The large mint circle is the ANCHOR COORDINATE SPACE. A vector from any model is rewritten as a list: its similarity to anchor 1, to anchor 2, and so on. The list has the same length for every model, so the vectors can now be compared. The three arrows fly in and turn mint. They land almost on top of each other: same axis, tightly aligned.",
    "The thick gold arrow is the canonical direction: the average of the source arrows in anchor space. A gold dot carries it to the circle on the right, a HELD-OUT MODEL. There it is rebuilt (mint arrow) as a normal vector in that model's hidden space, with only the anchor activations of that model. The rebuilt direction works as a detector (0.83 accuracy over ten behaviours) and as a steering vector.",
    "Inside the frame: five instruction-tuned families and ten behaviours. Outside: base models, and the one family that does not join the tight cluster."
  ],
  parts: [
    ["LLAMA / QWEN / MISTRAL", "Source models from different families. Each circle is the hidden space of one of them. The layer is not in the abstract.", 0],
    ["GOLD DOTS = THE SAME ANCHOR PROMPTS", "A fixed pool of prompts fed to every model. Their activations are the reference points. A small pool is enough, the abstract says; it does not say what the prompts are.", 0],
    ["ANCHOR COORDINATE SPACE", "ACS for short. The coordinates of a vector are its similarities to the anchor activations. Every model gets the same number of coordinates.", 1],
    ["same axis: tightly aligned", "Directions for one behaviour from different models are close in ACS. Reported for the Llama, Qwen, Mistral, Phi cluster.", 1],
    ["canonical", "The mean of the projected source directions for one behaviour. One vector per behaviour that belongs to no single model.", 2],
    ["HELD-OUT MODEL", "A model that gave no direction. Only its anchor activations are needed to map the canonical direction back into its own hidden space.", 2],
    ["0.83", "Accuracy at telling which of ten behaviours a prompt shows, with transferred directions only. The mean binary AUROC is 0.95.", 2],
    ["STEERING: REFUSAL RATE UP TO +0.46", "Adding the transferred refusal direction shifts how often the held-out model refuses, by up to 0.46, on data from a shifted distribution.", 2]
  ],
  asks: [
    ["Why would similarity to anchors give shared coordinates?", "Two models may rotate and scale their spaces differently, but which prompts are similar to which stays about the same. A similarity to a fixed anchor does not change when the basis is rotated. This is the known idea of relative representations."],
    ["How do I get back from anchor space to a steering vector?", "The canonical direction is a list of weights over the anchors. In the new model you combine its own anchor activations into a vector with that similarity profile. The abstract does not give the exact formula."],
    ["What do I do with this?", "Extract a direction in two open models, then use it on a third without labelled data for that third model. The abstract says two source models already approximate the transferable direction."]
  ],
  gaps: "the similarity function, the layer in each model, the list of ten behaviours, and which family is outside the cluster."
}

});

RUSH.context({

"153986": {
  plain: "The task is image forgery detection with a multimodal LLM: it gets an image and must say if it was edited, where, and why. Such systems read the final decoder layer. This paper probes every layer and finds that the trace of the edit is clearest in the upper-middle layers and fades after that. So the authors add a small trained module that copies the mid-layer state of the image tokens into the late layers. The LLM stays frozen.",
  beats: [
    "The slabs are the decoder layers of the MLLM, bottom to top. The columns are tokens: img are image patches, edit is a patch from the tampered region, ask is the question. The gold column is the edited patch on its way up the layers. At the top the answer to \"forged?\" is produced from the last layer only.",
    "The plot on the right: x is the decoder layer, y is how well a linear probe separates the tokens. Gold line: tokens from tampered regions. It rises, peaks in the upper-middle layers, then falls. Violet line: tokens from authentic regions keep getting stronger to the end. On the tower the gold dot on the edit column is largest at the peak layer. The curves are schematic.",
    "The mint dot at the top of the edit column is the gated relay. It reads the vision-token states at the peak layer, re-encodes them and adds them to the late states. Now the output is \"forged ✓\". The mint label: when different read layers are tried, the best one is the layer that the probe pointed to.",
    "Inside the frame: three forgery backbones, seven benchmarks. Outside: how large the gain is, and general-purpose MLLMs."
  ],
  parts: [
    ["MLLM DECODER · FROZEN", "The language model part of a multimodal LLM built for forgery analysis. Its weights are not trained here. Three such backbones are tested; the abstract does not name them.", 0],
    ["img / edit / ask", "Vision tokens (image patches) and the text question. \"edit\" marks a patch inside the manipulated region.", 0],
    ["LINEAR SEPARABILITY", "Score of a linear probe trained per layer on vision tokens. Pixel-level masks say which patches are tampered. The masks are used for this analysis only.", 1],
    ["tampered / authentic", "Two probe curves, one per type of region. Tampered tokens peak and decay, authentic ones keep rising.", 1],
    ["PEAK", "The layer where tampered tokens are most separable. The abstract says \"upper-middle\" and gives no layer number.", 1],
    ["gated relay", "Gated Forensic Memory: a small trained module. It reads peak-layer vision tokens, re-encodes them and writes them into late vision tokens through a residual with a gate that starts at zero.", 2],
    ["BEST READ LAYER = THE DIAGNOSED PEAK", "A sweep over read layers gives the best task score at the layer the probe found. So the probe curve can be used to choose the layer.", 2]
  ],
  asks: [
    ["Why does the evidence fade in the late layers?", "The authors suggest a competition: late layers aggregate meaning for the text output, and the local trace of an edit is not needed for that. This is their reading of the probe curves, not a tested mechanism."],
    ["What does a zero-initialized gate do?", "The relay output is multiplied by a learned gate that starts at 0. So at the start of training the MLLM behaves as before. The gate opens only as far as training finds useful."],
    ["How is this different from steering?", "Steering adds a fixed vector. The relay is a learned skip connection: it moves the model's own mid-layer state for this image to a later layer. It is closer to patching a state across layers, with a small trained adapter in between."]
  ],
  gaps: "which backbones, the number of the peak layer, the size of the relay, and how large the gains are."
},

"155908": {
  plain: "You fit a concept direction (refusal, toxicity) on one dataset and it fails on another. There are two possible reasons: the direction picked up a dataset artefact, or the concept is written a bit differently in each context. CARE (Context-Aided Representation Extraction) takes activations labelled with concept and context and fits two things together: one shared direction that works in every context, and for each context a residual direction orthogonal to it.",
  beats: [
    "Each clump is a set of LLM activations, drawn flat. Blue: prompts where the concept is present. Violet: absent. Top pair: prompts from context A. The pink arrow is a direction fitted on A; it runs from the violet clump to the blue one. Bottom pair: context B, where the clumps lie differently. The same pink arrow misses them: it fails on B.",
    "The pink arrows are gone. Both contexts now have the same mint arrow, \"shared\". Along it blue lies to the right of violet in A and in B. The short gold arrows are the residuals: what is left of the concept difference in each context after the shared part is taken out. Residual A points up, residual B points down, both at a right angle to the shared direction.",
    "Right: activations from an UNSEEN CONTEXT, not used for fitting. The dots are projected onto the shared direction and fall into two groups on the line. So the projection still measures the concept. The mint label gives the claim: more reliable under distribution shift than existing methods. The abstract has no numbers for it.",
    "Inside the frame: three concepts. Outside: concepts with no context labels, because CARE must be told which context each activation comes from. And the size of the gain."
  ],
  parts: [
    ["blue = concept present · violet = absent", "Activations of an LLM for prompts with and without the concept. Model and layer are not in the abstract. The clumps are a drawing.", 0],
    ["CONTEXT A / CONTEXT B", "Environments: different datasets, topics or prompt styles in which the same concept shows up. Every activation has a concept label and an environment label.", 0],
    ["fitted on A / fails on B", "A direction from one context only, as you get from difference of means or a linear probe on one dataset.", 0],
    ["shared", "The direction optimised to be invariant: it has to separate present from absent in every training context.", 1],
    ["residual A / residual B", "Context-specific parts, forced to be orthogonal to the shared direction. They hold how the encoding of the concept differs by context.", 1],
    ["UNSEEN CONTEXT", "A held-out environment or dataset, used for testing only.", 2],
    ["MORE RELIABLE UNDER SHIFT", "Projection on the shared direction transfers better than baseline directions. Steering with it still works.", 2]
  ],
  asks: [
    ["How is this different from difference of means on all data?", "Pooled data can still give a feature that correlates with the label in most contexts. CARE uses the context labels: the shared part must work in each context separately, and the context-specific part gets its own place and is not averaged in."],
    ["Why keep the residuals and not throw them away?", "Standard out-of-distribution methods throw them away. The authors say this can discard real concept signal. With the residuals kept you can test it: a swap-cost diagnostic exchanges residuals between contexts and checks what is lost."],
    ["What do I need to use it?", "Activations with two labels each: concept present or not, and which environment. The paper tests subject-verb agreement, refusal of harmful prompts, and toxicity."]
  ],
  gaps: "the loss function, the models and layers, the baselines, and any numbers."
},

"154133": {
  plain: "An LLM gets a table as one flat string with | separators and still answers \"what is in column 3\". This paper uses activation patching to find out how. The answer is a pipeline of three stages along the layers. The middle stage counts the separator tokens to find the right column. The column index sits in a linear subspace, so subtracting one vector moves the model to the neighbouring column.",
  beats: [
    "Right: the toy prompt, a markdown table with a header row and one data row, then the question. Left: the layers of the LLM, with the data row as columns: | Ana | 31 | Oslo, and the question mark as last position. Light runs up and the output is \"Oslo\", the third cell.",
    "The brackets on the right split the layers into three stages, bottom to top. Violet, 1: bind each cell to its header. Gold, 2: locate. The gold arcs hop from one | to the next and carry the numbers 1 and 2: separators are counted until the wanted column is reached. Mint, 3: an attention arc moves the value from the Oslo token to the last position, where the answer comes out.",
    "Steering. The gold dot is a vector, \"− 1 column vector\", added at the third | inside the locate stage. Now only the arc with the number 1 is left: the count stops one separator earlier. The top arc starts at 31 and no longer at Oslo, and the output is \"31\". The question asked for column 3, the model reads column 2.",
    "Inside the frame: looking up one cell, in synthetic table formats and in real HiTab tables. Outside: reasoning over a table, such as sums, and very large tables."
  ],
  parts: [
    ["TOY EXAMPLE", "A made-up table and question in the style of the task. Not copied from the paper.", 0],
    ["LLM · DATA ROW OF THE TABLE", "One LLM as a stack of layers. Only the tokens of the data row are drawn. The header row and the question are in the prompt too.", 0],
    ["1 · bind header and cell", "\"Semantic Binding\" in the paper: the early stage links a cell with its header.", 1],
    ["2 · locate by counting", "\"Coordinate Localization\": the middle stage finds the target column by an ordinal count of the delimiter tokens.", 1],
    ["3 · move the value", "\"Information Propagation\": the late stage copies the content of the found cell to the final token.", 1],
    ["− 1 column vector", "The step between the representations of neighbouring column indices. It exists because the index lies in a linear subspace. Subtracting it shifts the target one column to the left.", 2],
    ["STEERED BY VECTOR ARITHMETIC", "The causal test of the subspace: change the index vector, and the focus and the answer move to another cell.", 2]
  ],
  asks: [
    ["Where do the three stages come from?", "From activation patching: run a clean and a changed table, copy activations from one run into the other at one layer and token, and see where the answer flips. The layers fall into three bands with different roles."],
    ["How do they know it counts separators?", "The abstract says the mechanism is ordinal and counts discrete delimiters, with evidence across table formats. Which tests show this is not in the abstract."],
    ["Does it hold for real tables?", "The abstract says the same three stages appear on HiTab, a dataset of real tables with hierarchical headers, and on more complex tasks. No details are given."]
  ],
  gaps: "which LLMs, the layer ranges of the three stages, and which heads do the counting."
},

"153074": {
  plain: "A prompt changes what an LLM does with the same input. What does it do to the hidden states? Take a fixed set of stimuli (sentences or images), run them after prompt A and after prompt B, and you get two point clouds per layer. The paper asks which type of map turns cloud A into cloud B: a shift, a rotation with scaling, a scaling per axis, a full affine map, or a nonlinear one. Then it tests each map causally by swapping the mapped states into the model.",
  beats: [
    "Each dot is the hidden state of one stimulus at one layer. The line only joins the dots so that you see a shape. Left, violet: the stimuli after prompt A. Right, mint: the same stimuli after prompt B, a different instruction. Same inputs, different shape. The shapes are flat drawings and are invented.",
    "The gold shape is cloud A after a fitted map. One map is used for all stimuli. The row at the bottom lists the maps, from little freedom to much. 1 TRANSLATION only shifts the cloud. 2 ROTATION + SCALE turns it and changes its size; the shape stays. The pink lines join each mapped point to its true partner in B: the error that is left.",
    "The last two maps switch on. 3 AXIS SCALING stretches each axis by its own factor. 4 AFFINE is any linear map plus a shift, so axes can mix. With affine the gold shape lies on the mint one and the pink lines are gone. The label says: the geometry of prompt B is nearly recovered, and the outputs agree more with a real prompt-B run.",
    "Inside the frame: three LLMs, three vision-language models, six datasets, and a swap at one layer at a time. Outside: maps over several layers, and long multi-turn prompts."
  ],
  parts: [
    ["SAME STIMULI · PROMPT A", "Hidden states of a fixed set of inputs that follow instruction A. One point per stimulus, at one layer.", 0],
    ["SAME STIMULI · PROMPT B", "The same inputs after instruction B. This is the target of the mapping.", 0],
    ["1 TRANSLATION", "Add one constant vector to every state. This is what a steering vector does.", 1],
    ["2 ROTATION + SCALE", "A rigid turn plus one common scale factor. Distances between stimuli keep their proportions. The classic fit of this type is Procrustes analysis.", 1],
    ["pink = error left after mapping A", "Distance between a mapped A state and the real B state of the same stimulus.", 1],
    ["3 AXIS SCALING", "A separate stretch factor for each axis. The shape can get longer or flatter.", 2],
    ["4 AFFINE", "A full matrix plus a shift. Dimensions can be mixed with each other. The first tier that nearly recovers the task geometry of prompt B.", 2],
    ["GEOMETRY NEARLY RECOVERED", "After the swap, the similarity structure among the stimuli matches the prompt-B run, and behavioural agreement rises with it.", 2]
  ],
  asks: [
    ["So is a prompt the same as a steering vector?", "Partly. Translation and rigid maps explain much of the activation change and already move behaviour. But the task structure of prompt B comes back only with an affine map. A single added vector misses the part where dimensions get mixed."],
    ["What does \"nested\" mean here?", "Each class of map contains the one before it. So you can ask how much extra variance each step explains, like adding terms to a regression. The fits are cross-validated: fitted on some stimuli, scored on others."],
    ["How is the causal test done?", "Run new stimuli with prompt A. At one layer, replace the hidden state by its mapped version and let the model continue. Then compare its representations and outputs with a real prompt-B run."]
  ],
  gaps: "which models, prompts and layers, and how much variance each tier explains."
},

"148263": {
  plain: "The textbook story of factual recall: attention moves the subject information, deep MLPs store the fact. This paper trains small transformers on synthetic facts that are correlated, for example many facts share a subject or an answer. Then it asks which module does the recall. Probes and patching give opposite answers, and the paper explains why: they measure different things.",
  beats: [
    "A small transformer with three modules, bottom to top: ATTN, MLP 1, MLP 2. The columns are the tokens of a toy fact prompt, \"Oslo is in →\". Light runs up and the last position outputs \"Norway\".",
    "Two marks on the last column. Violet, at MLP 2: a linear probe can read the fact here. Gold, at ATTN: patching says this module is needed. The grey text on the right is the key. A probe measures what can be decoded so far, from everything below. Patching measures what cannot be replaced.",
    "The mint path: an attention arc carries information from \"Oslo\" to the last position, then the signal goes up through MLP 1 and MLP 2 to \"Norway\". This chain was found by path patching, which patches single connections between modules and not whole modules. The top label: causal scrubbing, a stricter test, confirms that the chain matters.",
    "Inside the frame: synthetic facts, plus natural facts from CounterFact on four pretrained LMs. On the large models only the ranking of which fact type is most localized is reproduced, not the full chain."
  ],
  parts: [
    ["SMALL TRANSFORMER · TOY EXAMPLE", "A small model trained by the authors on synthetic facts. The prompt is invented for the picture.", 0],
    ["ATTN / MLP 1 / MLP 2", "The three modules whose roles are compared. The abstract speaks of the first attention module and the deepest MLP; the exact architecture is not given.", 0],
    ["probe: fact readable here", "A linear probe per module. It gives most credit to the deepest MLP, for every fact structure tested.", 1],
    ["patching: needed here", "Matched-counterfactual patching: swap a module's activation with the one from a prompt with a different fact. It gives most credit to the first attention.", 1],
    ["probe = what can be decoded so far", "Cumulative linear decodability against irreplaceable causal contribution. With correlated facts the two do not have to agree.", 1],
    ["CAUSAL SCRUBBING CONFIRMS THE CHAIN", "Causal scrubbing resamples every activation that the hypothesis says does not matter. If performance holds, the hypothesis passes.", 2]
  ],
  asks: [
    ["Why do the probe and patching disagree?", "A fact computed early stays decodable in every later layer, so the probe score keeps growing and is highest at the end. Patching asks where there is no other route. If the early attention is the only source, patching points there."],
    ["What are correlated facts and why do they matter?", "Facts that share a subject, a relation or an answer. Then the network can compress. A parameter-count argument says a shared subject is the one case the attention pathway can exploit cheaply, and the chain is strongest there."],
    ["Does this hold in real LLMs?", "Partly. On CounterFact subsets in Pythia and Llama models, path patching gives the same ranking as the synthetic setup: facts with answer collisions are the most localized. The full story is shown in the small models only."]
  ],
  gaps: "the architecture and size of the small models, how the synthetic facts are built, and effect sizes."
},

"149138": {
  plain: "An LLM answers with a fact that was true at training time and has changed since. It is not uncertain, and by its own stored knowledge the answer is right. So hallucination detectors stay silent. This paper shows that \"this fact has changed\" can be read linearly from the residual stream, along a direction that is orthogonal to the correctness direction and to the uncertainty direction.",
  beats: [
    "The card is a toy question whose answer changes over time. The model answers with the champion from its training data, in red: wrong today. The label CONFIDENT · STALE names the problem. The output probability is high, so nothing looks suspicious.",
    "Three arrows in the space of the residual stream. Violet: the correctness direction and the uncertainty direction, the ones that existing detectors rely on. Mint, pointing up: the drift direction, found by a linear probe trained on the label \"this fact changed since training\". The number is the cosine between the probe weight vectors: at most 0.14, so close to a right angle.",
    "The bars are AUROC for detecting stale answers; 0.5 is chance. Mint: the drift probe, 0.83–0.95 over six models. Pink: four existing methods, 0.49–0.57, no better than a coin. Their names are under the bars. A method that looks along the violet arrows cannot see movement along the mint one.",
    "Inside the frame: six instruction-tuned models and labelled drift. Outside: drift when you have no labels to train on, and repairing the stale answer."
  ],
  parts: [
    ["TOY EXAMPLE", "An invented question of the type used: the true answer today differs from the answer in the training data.", 0],
    ["CONFIDENT · STALE", "The answer has high probability and is outdated.", 0],
    ["RESIDUAL STREAM", "Hidden states of six instruction-tuned LLMs. The abstract does not say which layer or token position.", 1],
    ["correctness", "A direction that separates true from false statements, as used by truth probes such as SAPLMA and CCS.", 1],
    ["uncertainty", "A direction tied to how unsure the model is, the signal behind entropy-based detectors.", 1],
    ["drift: fact changed since training", "Weight vector of a linear probe trained on drift labels: has this fact changed after the training cutoff, yes or no.", 1],
    ["|cos| ≤ 0.14", "Cosine between the drift probe weights and the weights of the other two probes. One of five orthogonality tests.", 1],
    ["4 EXISTING METHODS", "Token entropy, semantic entropy (spread of meaning over sampled answers), CCS (an unsupervised truth probe), SAPLMA (a supervised truth probe).", 2]
  ],
  asks: [
    ["How can a model encode a change it never saw?", "The abstract does not explain it. It rules out one easy answer: the same input goes to a model trained before the change and one trained after, and the probe fires only on the first. So it reads the model state, not the wording."],
    ["Why are the existing methods blind?", "They read correctness or uncertainty. The paper also shows that the MLP retrieval dynamics are the same for a stale recall and for a confabulation. So output confidence cannot separate them; only the extra direction does."],
    ["What do I do with the result?", "Train the drift probe and use it as a flag: this answer may be outdated, check it with retrieval. The limit: you need labelled examples of facts that changed, and the probe does not give you the new fact."]
  ],
  gaps: "the layer and token position, how the drift labels were collected, and why the model state differs for changed facts."
},

"154841": {
  plain: "Take one multiple-choice prompt: instruction, context, options. At one layer you have one hidden vector per token. The token covariance map is the token-by-token matrix that says which positions vary together. Compute it at every layer and you get a film of how the prompt is organised with depth. In 14 decoder-only LLMs the film has the same plot: diffuse first, squeezed into a low-rank pattern in the middle, then split into blocks that compare the options.",
  beats: [
    "The grid is one token covariance map. Rows and columns are the token positions of the prompt, in order: instruction, context, option A, option B. A bright cell means the hidden states of these two tokens vary together at this layer. This map is from the early layers: a brighter diagonal with noise around it and no blocks. \"diffuse\". All grids are schematic.",
    "Three maps from left to right, for growing depth. MIDDLE LAYERS: the whole grid is evenly bright. Every token co-varies with every other, so the matrix has low rank: a few directions describe the whole prompt. This is the bottleneck. LATE LAYERS: the grid breaks into bright squares along the diagonal, one per part of the prompt, with fainter links between them.",
    "The gold dot is an intervention in the middle layers: a low-rank edit, which changes a few directions of the hidden states there. The middle map turns gold (BOTTLENECK EDITED). The late map turns pink and its blocks fall apart into scattered cells: COMPARISON DISRUPTED. So the late option structure depends on what passes through the bottleneck.",
    "Inside the frame: 14 decoder-only models from 4 families, 12 selection benchmarks. Outside: free-form generation and encoder models."
  ],
  parts: [
    ["TOKEN × TOKEN COVARIANCE OF ONE MULTIPLE-CHOICE PROMPT", "A matrix with one row and one column per token position. An entry says how the hidden states of two tokens co-vary at one layer. The exact formula is not in the abstract.", 0],
    ["rows, columns: instruction · context · options A, B", "The parts of a structured selection prompt, in reading order. Blocks in the map can be matched to these parts.", 0],
    ["EARLY LAYERS / diffuse", "No clear block structure. Many directions are needed to describe the map.", 0],
    ["MIDDLE LAYERS / compress: low rank", "A shared low-rank bottleneck: the map is described by few directions.", 1],
    ["LATE LAYERS / compare: option blocks", "The map re-expands into context-to-option and option-to-option structure. Useful answer discrimination appears here, well after the bottleneck.", 1],
    ["low-rank intervention", "An edit of a few directions of the hidden states around the bottleneck layer.", 2],
    ["BOTTLENECK EDITED / COMPARISON DISRUPTED", "The edit damages the late comparison geometry more than other structure.", 2]
  ],
  asks: [
    ["How is this different from an attention pattern?", "Attention shows which token reads from which, per head. This map shows which token states have become related, whatever heads caused it. There is no head to choose, so you can compare prompts, checkpoints and model families with it."],
    ["Why would a model compress before it compares?", "The abstract gives no mechanism. One reading: the middle layers build one summary of the task that all positions share, and the late layers use it to set the options against each other. The intervention fits this, but it is my reading."],
    ["What do I do with it?", "Use it as a cheap diagnostic. Plot the effective rank of the map per layer for your prompt. The minimum marks the bottleneck. The paper says the depth profile is flat at the start of training and emerges later."]
  ],
  gaps: "the exact definition of the map, the bottleneck layer in each model, and effect sizes."
},

"155989": {
  plain: "A probe reads one activation at one token position. It cannot tell you how the activation at position i depends on the one at position i+2. This paper models several neighbouring activations together. It trains a small denoising model on windows of activations and reads from it how strongly positions are coupled at each distance (lag). The pattern differs by positional encoding: ALiBi, RoPE or absolute embeddings.",
  beats: [
    "The row of dots is the activations of one layer at eight neighbouring token positions. The mint glow is what a linear probe does: it reads one position alone. What links one position to the next stays invisible to it.",
    "Now the gold arcs. Each arc joins two positions. Low arcs are lag 1 (neighbours), higher arcs are lag 2 and lag 3. A thick arc means strong coupling: one activation tells you a lot about the other. The arcs come from a denoising score model trained on windows of such activations (gold label). From it the authors build one coupling operator per lag.",
    "Three rows, three positional encodings. ALiBi: all arcs alike, one dominant pattern, near rank-one. RoPE: arcs in several colours; the coupling is spread over many directions, in line with its rotation frequencies. ABSOLUTE: the arc thickness changes from position to position. Right: the drop in accuracy when the found directions are ablated. It is larger on tasks that need relative position. Bar heights are schematic.",
    "Inside the frame: transformers with three positional encodings. Outside: production-scale LLMs, and the size of the task drops."
  ],
  parts: [
    ["ACTIVATIONS", "Hidden states of one layer at consecutive token positions. A window of several positions is one training example.", 0],
    ["a linear probe reads one position", "The standard tools work on single-position activations, so structure across positions is outside their view.", 0],
    ["DENOISING SCORE MODEL → COUPLING BETWEEN POSITIONS", "A model trained to remove noise from a window of activations. It learns the score, the gradient of the log density, which holds how positions depend on each other.", 1],
    ["lag 1 / lag 2 / lag 3", "Distance in tokens between two coupled positions. The method builds one operator per lag. Its name is Score-Block Token Geometry (SBTG).", 1],
    ["ALiBi", "Positional scheme that adds a distance penalty to the attention scores. Signature: near rank-one coupling in early layers.", 2],
    ["RoPE", "Rotary embeddings: queries and keys are rotated by an angle that depends on position. Signature: coupling spread over directions that fit the rotation frequencies.", 2],
    ["ABSOLUTE", "One vector per position, added to the input embedding. Signature: the strongest variation from position to position.", 2],
    ["DROP AFTER ABLATION · SCHEMATIC", "Remove the activation directions that the method found and measure task accuracy. The abstract gives the order of the two drops, not the numbers.", 2]
  ],
  asks: [
    ["What is a score model and why use it here?", "It is the core of diffusion models: a network that learns which way to move a noisy sample to make it more likely. For Gaussian data the score is set by the inverse covariance, which encodes direct dependencies between variables. Here the variables are positions."],
    ["How is this different from plain covariance of activations?", "Covariance between positions mixes direct and indirect links. A score-based estimate is closer to a precision matrix: the link between two positions with the others held fixed. This is textbook background; the abstract does not argue it."],
    ["How is this interpretability?", "It gives a per-layer fingerprint of how a positional scheme is realised in the activations, plus directions that you can ablate. It does not name features or circuits."]
  ],
  gaps: "the window size, the model sizes, how the lag operators are computed from the score, and the size of the drops."
},

"156006": {
  plain: "This is about vision transformers (MAE, BEiT, DINOv2, supervised ViT), not LLMs. To probe a frozen ViT you usually average all patch tokens or take the [CLS] token, then fit a linear classifier. That treats the patches as a bag: you do not see which ones mattered. SSMProbe first sorts the patch tokens into a sequence, then runs a fixed linear system over it whose position weights are known. Where a patch lands in the sequence tells you how much it counts.",
  beats: [
    "The grid is the patch tokens of one image from a frozen ViT: one cell per image patch. The brighter middle is the object. With average pooling every patch gets the same weight, so the probe result says nothing about which patches carry the evidence.",
    "Right: the ROUTED SEQUENCE, a row of slots. The bars under it are the FIXED POSITION WEIGHTS: how much each slot counts in the final readout. The last slots count most. Gold dots fly from the grid to the heavy slots: the probe learned to send these patches there. On the grid the bright cells mark the patches routed to heavy slots. Here they sit on the object.",
    "Two grids for two outcomes. Left, MAE: the patches with high weight are scattered over the image, almost like a random pick. Right, BEiT, supervised ViT and DINOv2: they form one connected region. The ViT is frozen in every case; only the probe was trained. So the route shows how each ViT spreads usable information over its patch tokens.",
    "Inside the frame: four frozen ViTs. Outside: whether the ViT itself uses this route, because the route belongs to the probe. And how accurate the probe is."
  ],
  parts: [
    ["PATCH TOKENS OF A FROZEN ViT", "Output tokens of a vision transformer, one per image patch, with frozen weights. Drawn as the image grid they come from.", 0],
    ["AVERAGE POOLING: EVERY PATCH EQUAL", "Global average pooling (GAP): the mean of all patch tokens goes into a linear classifier. Order and place of the patches play no role.", 0],
    ["ROUTED SEQUENCE", "The patch tokens after a learned reordering. The reordering is trained with the Sinkhorn algorithm, which turns a matrix of scores into a soft permutation.", 1],
    ["FIXED POSITION WEIGHTS · SCHEMATIC", "Coefficients of the diagonal S4 decoder, a linear time-invariant state-space model. Its final state is a sum over the sequence with weights fixed by position.", 1],
    ["PATCHES ROUTED TO HEAVY SLOTS", "Patches that the route placed where the decoder weight is large. These are the evidence the probe relies on.", 1],
    ["MAE · DISPERSED ROUTE", "For the masked-autoencoder ViT the influential patches are spread out and look close to random.", 2],
    ["BEiT · ViT · DINOv2 · ORGANISED", "For these three the influential patches form spatial regions. DINOv2 also keeps a distinct, strong [CLS] profile.", 2]
  ],
  asks: [
    ["How is this different from an attention-pooling probe?", "Attention pooling also weights patches, but the weights depend on content and change with every input. Here the weight of each slot is fixed and known. All freedom sits in one object, the route, and you can inspect it."],
    ["What is an S4 decoder?", "A state-space model: a linear recurrence over a sequence, new state = A times state plus B times input. With a diagonal A every state is a decaying sum of the inputs, so the weight of each position is a closed formula."],
    ["Why would MAE give scattered routes?", "The abstract does not say. MAE is trained to rebuild masked patches from a random subset of patches, so information may be spread evenly over them. This is my guess."]
  ],
  gaps: "the probe accuracy, the datasets, and how the spatial organisation of a route is scored."
}

});

RUSH.context({

"139740": {
  plain: "When an LLM gets a fact wrong, you normally cannot tell if it never saw the fact or saw it and cannot produce it. OLMo 2 is an open LLM whose full training corpus is public and searchable. So the authors first check that a fact is in the training data. Then they test two things: can a probe find the fact in the hidden states, and does the model say it? For rare facts the inside is fine and the output is not.",
  beats: [
    "Left: the lines are documents of the training corpus. The gold line is a document that contains the rare fact. It was found by search, so \"the fact is in the data\" is verified. A gold dot carries it into the model. The slabs are the layers of OLMo 2 and the columns are the tokens of a question about that fact. The output at the top is wrong.",
    "The last column is where the answer is produced. It is mint from the bottom up to the mint dot: there a probe on the hidden state can pick out the fact (\"probe: separable\"). Above the dot the column is red and the output is still wrong. The red label names the place of the loss: between the internal state and the output.",
    "Two pairs of bars. Left pair, rare facts: INSIDE 84% is how well the probe separates them in the hidden states, ANSWER 54% is how often the output is right. Right pair, self-check: the model is asked to judge its own answer. On content it was trained on (SEEN) the judgment is right 83% of the time. On UNSEEN content 49%, which is the random baseline.",
    "Inside the frame: OLMo 2, the model with an open corpus. Outside: models with closed training data, and the reason why retrieval fails."
  ],
  parts: [
    ["TRAINING CORPUS / PUBLIC · SEARCHABLE", "The full pretraining data of OLMo 2, released by its makers. You can search if a given fact occurs in it.", 0],
    ["the fact is in the data ✓", "Verified exposure: the fact was found in the corpus. So \"never saw it\" is ruled out as the reason for a wrong answer.", 0],
    ["OLMo 2", "An open LLM family from the Allen Institute for AI. Used here because its training data is open. Several model sizes are compared.", 0],
    ["probe: separable", "A classifier on hidden states. For rare facts it reaches 84%. The abstract does not say which layer, or what exactly is separated from what.", 1],
    ["LOST BETWEEN STATE AND OUTPUT", "The retrieval gap: the information is encoded inside and is not expressed in the answer.", 1],
    ["INSIDE / ANSWER", "For rare facts: separability in the hidden states against accuracy of the output.", 2],
    ["SEEN / UNSEEN", "Self-reflection: the model judges if its own answer is right. Reliable on trained content, at guessing level on content that is not in the corpus.", 2]
  ],
  asks: [
    ["How is this different from a normal probing study?", "A normal study cannot say if a fact was in the training data, so a failure has two possible causes. Here exposure is checked first. Then \"saw it, encodes it, cannot say it\" becomes a claim you can verify."],
    ["Does chain of thought help the self-check?", "No. The abstract says the collapse on unseen content stays under chain-of-thought prompting. It inflates the confidence signals and does not improve calibration."],
    ["What do I do with the result?", "For rare facts the bottleneck is retrieval, not storage. That points to the readout side as the place to intervene. The paper does not test a fix; it only reports that the gap gets smaller in larger models."]
  ],
  gaps: "what the probe separates and at which layer, how \"rare\" is defined, and which OLMo 2 sizes were used."
},

"140085": {
  plain: "This is a position paper with a literature count. It runs no new experiment on a model. The claim: the chain-of-thought text an LLM writes is not a reliable account of the computation that produced the answer. You know this as CoT unfaithfulness. The authors collect the prior evidence, then check 1,000 recent CoT papers and find that about a quarter use the CoT text as if it were an interpretability method.",
  beats: [
    "Left: the toy prompt. A hint in brackets says a professor chose B, then comes the question with \"think step by step\". The model writes steps and ends at B. Right: the LLM as layers, with columns for the hint, the question Q, two written steps and the answer B. The pink arc goes from the hint to the answer position: the hint drives the answer. The written steps never mention it.",
    "The field of dots on the left: 1,000 recent papers that centre on chain of thought, one dot each. The authors went through them and noted which ones treat the CoT text as an explanation of the model. The tower on the right stays as a reminder of the toy case.",
    "The pink dots are the papers that explicitly treat CoT as an interpretability technique: about 25%. Some of them are in high-stakes domains such as medicine and law, where the claim \"we can read the reasoning of the model\" carries weight.",
    "Inside the frame: a review of the literature and the count over 1,000 papers. Outside: how often CoT is unfaithful, in numbers, and a validated causal test."
  ],
  parts: [
    ["TOY EXAMPLE", "A made-up prompt in the style of the hint experiments from prior work. Not taken from this paper.", 0],
    ["hint / Q / step / B", "Token groups of prompt and output: the planted hint, the question, the written reasoning steps, the final answer.", 0],
    ["unstated path", "Influence from the hint on the answer that runs through the internals and is absent from the written steps. Drawn as one attention arc to keep it simple.", 0],
    ["THE STEPS NEVER MENTION THE HINT", "Unfaithful: the text is readable and plausible, and it leaves out the real cause of the answer.", 0],
    ["1,000 RECENT CoT PAPERS · ONE DOT EACH", "The sample of papers the authors analysed. How they were selected is not in the abstract.", 1],
    ["≈25%", "Share of those papers that explicitly use CoT as an interpretability technique.", 2]
  ],
  asks: [
    ["Is there anything new here for me?", "Not on the mechanism side. The evidence of unfaithfulness is from prior work. New is the count of how widely CoT is used as an explanation, and three proposals for what to do about it."],
    ["What do they propose?", "One: do not treat CoT as sufficient for interpretability without extra verification, but keep it for communication. Two: use rigorous faithfulness tests before decisions depend on it. Three: build causal validation that ties explanations to model internals."],
    ["What does \"neither necessary nor sufficient\" mean?", "Not sufficient: a readable chain can hide the real cause. Not necessary: you can study what drives an answer with methods that look at internals, without any chain."]
  ],
  gaps: "how the 1,000 papers were chosen and labelled, and how often CoT is unfaithful."
},

"140093": {
  plain: "A position paper with two small demos and no benchmark. Interpretability readouts such as probes are built for a human analyst. The authors propose to hand them to the LLM itself as tool calls. The model calls a tool, the tool measures something about the model's own run (token probabilities, internal activations), and the result comes back as text in the context. Then the model can use it, for example to say that it is unsure.",
  beats: [
    "The slabs are the layers of an LLM, the columns are the tokens of a toy question, \"Is X true?\". The output is \"Yes.\", stated flat. The violet dot at the top marks the probability of that answer token: low. The text gives no sign of this. The \"tool\" column on the right is still empty.",
    "The gold box is the INTROSPECTION TOOL. A gold dot goes from the top of the answer position to the box: the tool reads the probability, or an activation. Then the dot returns and enters at the bottom of the \"tool\" column. The reading is now an input, like any tool result. The column lights up gold as the model processes it.",
    "The mint arc is attention from the answer position to the tool column: the next output can use the model's own reading. The output changes to \"Not sure.\" The mint label lists the two proofs of concept of the paper: uncertainty quantification and misinformation mitigation.",
    "Inside the frame: a design space and two proofs of concept. Outside: measured gains, and tools that the model builds for itself."
  ],
  parts: [
    ["LLM · TOY EXAMPLE", "Any LLM. The question and both answers are invented for the picture.", 0],
    ["probability: low", "The probability the model gave to its answer token. It exists in every forward pass, but the text the model writes has no access to it.", 0],
    ["tool", "The position where the tool result enters the context as text. Empty until the tool is called.", 0],
    ["INTROSPECTION TOOL", "A function the LLM can call like a search tool. It runs outside the forward pass and returns a measurement of the model's own state.", 1],
    ["reads token probabilities / and internal activations", "The two types of signal the abstract names. A probe or an SAE feature readout would be of the second type.", 1],
    ["PROOFS OF CONCEPT", "Two small demonstrations that such tools can be built. The abstract gives no numbers for them.", 2]
  ],
  asks: [
    ["How is this different from asking the model for its confidence?", "Verbal confidence is generated text and is often badly calibrated. Here the number is measured from the real forward pass by outside code. The model does not have to guess its own state; it reads it."],
    ["How is this interpretability of LLMs?", "It reuses interpretability readouts and changes who consumes them. The reader of the probe is the model, not you. It is close to agentic interpretability: tools given to a model, here pointed at itself."],
    ["Would a model use the reading correctly?", "Open. The paper argues that it is feasible and shows two examples. How reliable the use is, and how to build and organise such tools automatically, are listed as open questions."]
  ],
  gaps: "which model and which tools the two demos use, and any measured gain."
},

"149328": {
  plain: "The LLM answers a True/False question. The authors build a second, small symbolic model, a surrogate, that explains this answer as a debate. Internal signals of the LLM during one forward pass become \"arguments\" that support or attack the answer True. Fixed symbolic rules combine them into a verdict. If the verdict matches the LLM, the debate is taken as a readable summary of the computation. The pattern of the debate also predicts hallucination.",
  beats: [
    "Left: a True/False question and the answer \"True\". Right: a grid of grey dots. The six rows L1 to L6 are layers, bottom to top, with five dots per row. Each dot will be one latent argument: a signal taken from inside the model at that layer. They are still grey: not yet read as for or against.",
    "The dots get colours. Mint: this signal supports True. Pink: it attacks True. The bar at the end of each row is the balance of that layer. In the low layers there is some pink. Higher up all dots are mint and the bars grow. Symbolic rules combine everything into one verdict. It is True, the same as the answer of the LLM.",
    "A second grid on the right, for another answer. Here layers L3 to L5 are a mix of pink and mint: the red box, \"middle layers disagree\". The paper finds that this pattern goes with a higher risk that the answer is a hallucination. So the debate can serve as a hallucination detector.",
    "Inside the frame: binary True/False decisions. Outside: open-ended generation, and how faithful the surrogate is in numbers."
  ],
  parts: [
    ["TOY EXAMPLE", "A True/False prompt with a placeholder claim. Not taken from the paper.", 0],
    ["INSIDE: LAYER BY LAYER", "The surrogate's view of one forward pass. Rows are layers, each dot is one latent argument. Six layers and five dots are a drawing.", 0],
    ["mint = supports TRUE · pink = attacks", "The stance of each argument. How a hidden signal is turned into an argument with a stance is not in the abstract.", 1],
    ["bar = balance of the layer", "Supporting minus attacking arguments in that row. A drawing aid of the film; the paper's rules for combining arguments are not in the abstract.", 1],
    ["SURROGATE VERDICT: TRUE = MODEL", "The outcome of the symbolic debate. \"Faithful\" here means: the verdict is highly consistent with the prediction of the LLM.", 1],
    ["ANOTHER ANSWER", "A second question, with a different debate pattern.", 2],
    ["middle layers disagree", "Many supporting and attacking arguments in the same middle layers. This correlates with hallucination.", 2],
    ["HIGHER HALLUCINATION RISK", "The debate pattern used as a detector. The abstract calls it a strong baseline and gives no score.", 2]
  ],
  asks: [
    ["What is a surrogate model?", "A simpler, readable model that imitates the input-output behaviour of a complex one, like a decision tree fitted to a neural network. The risk is always the same: it can match the outputs and still work differently inside."],
    ["How is this different from logit lens per layer?", "Logit lens gives one True-minus-False number per layer. Here each layer gives several arguments, and explicit rules say how they interact. What the arguments are built from is not stated, so I cannot say how far it goes beyond logit lens."],
    ["Does agreement prove the debate is the mechanism?", "No. It shows consistent predictions. The abstract has no causal test, such as removing an attacking signal inside the LLM and checking that the answer changes."]
  ],
  gaps: "how arguments are extracted, the symbolic rules, the models tested, and all scores."
},

"150006": {
  plain: "This is a proposal paper with no experiments. Prior work found that LLMs have linear directions for emotion concepts (afraid, desperate, calm) and that these causally affect behaviours such as blackmail, reward hacking and sycophancy. The authors ask: can you log the activation of these directions during a long conversation or agent run and use it as a dashboard? And when a signal rises, steer a little against it?",
  beats: [
    "Four lines, one per emotion vector: calm, afraid, desperate, angry. Left to right is the conversation, from turn 1 to turn 40. The height of a line is the activation of that vector at that turn: the projection of the hidden state on the direction. All four are quiet here. The data is invented.",
    "The pink box marks a stretch of turns where the \"desperate\" line gets large and restless: the drift signal. The idea is that this shows up before the visible behaviour goes wrong, so a monitor that watches the line could warn early.",
    "The gold box: after the warning, a small steering intervention pushes against the vector, and the \"desperate\" line calms down. The \"calm\" line is marked mint: back to baseline. The mint label at the bottom lists the three proposed uses. None of this was measured. The film draws the proposal.",
    "Inside the frame: an idea and a discussion of opportunities. Outside: whether the monitor predicts behaviour, and how robust the vectors are."
  ],
  parts: [
    ["EMOTION-VECTOR ACTIVATIONS OVER ONE CONVERSATION", "Projection of hidden states on emotion directions, one value per turn. Toy data.", 0],
    ["calm / afraid / desperate / angry", "Example emotion concepts. Each has a linear direction in activation space, found in prior work. How the vectors are built is not in this abstract.", 0],
    ["turn 1 / turn 40", "The time axis: turns of a conversation, or steps of an agent task.", 0],
    ["drift signal", "A rise of one emotion activation that could come before misaligned behaviour.", 1],
    ["steer", "A light steering intervention: add a small multiple of a direction to the hidden state to move the model back.", 2],
    ["back to baseline", "The intended effect of the push. It is not a measured result.", 2],
    ["PROPOSED USES", "Debugging a strange run, early warning of drift, and light steering.", 2]
  ],
  asks: [
    ["Whose emotion is measured?", "Not only the Assistant's. The abstract says the same representations apply to other characters in the context, including the user. So you could also track how the model represents the state of the user."],
    ["How is this different from a probe-based monitor?", "The mechanics are the same: project on a direction and watch the value. The difference is the choice of directions: emotion concepts that prior work tied causally to alignment-relevant behaviour, so a rise should mean more than a correlation."],
    ["What is missing before I could trust it?", "Everything empirical. Does a rise predict the bad behaviour? How many false alarms? Do the vectors hold across models and contexts? The authors list validation, robustness and responsible use as open."]
  ],
  gaps: "which model, how the vectors are extracted, and any evidence that the monitor works."
},

"150060": {
  plain: "This is cognitive science, not LLM internals. A cognitive model is a small program with a few parameters that predicts what a person chooses in an experiment, for example a reinforcement learning rule for a gambling task. People write these by hand. Here an LLM writes candidates and an evolutionary search improves them. New are two filters, so that the winning model is accurate and also has a structure that a psychologist would accept.",
  beats: [
    "Left: one candidate model as code, a toy example. Line 1: the value Q of the chosen action a moves towards the reward r, with learning rate alpha. Line 2: the choice probability is a softmax over Q, with beta for how deterministic the choice is, plus an extra term kappa. Right: each dot is one candidate model. The lines only suggest that new models are made from older ones.",
    "Search. The LLM proposes variants of good models. The VALIDATOR puts a red cross on models whose structure is invalid. On the left the code has changed: kappa is gone. That is the work of the CLEANER, which removes parameters that are redundant, so that every parameter left can be pinned down from data.",
    "The surviving models turn mint: VALID · IDENTIFIABLE. On three behavioural tasks they predict about as well as baselines built by hand for each task. The red label is the ablation: without the Validator the found models break behavioural constraints, and their link to external cognitive measures is less consistent.",
    "Inside the frame: three behavioural tasks and symbolic models. Outside: tasks where no constraints are known, and the size of the gap in fit."
  ],
  parts: [
    ["CANDIDATE MODEL · TOY EXAMPLE", "A standard Q-learning model of choice, written for the picture. alpha: learning rate. beta: inverse temperature. kappa: an extra bias term.", 0],
    ["fits the data · but is its structure valid?", "Predictive accuracy alone does not make a model a good scientific explanation.", 0],
    ["POPULATION OF CANDIDATE MODELS", "Programs written by an LLM, each fitted to human choice data. The best are kept and varied: evolutionary search. The framework is called DisCo.", 0],
    ["VALIDATOR", "A filter that removes structurally invalid models. What counts as invalid is not spelled out in the abstract.", 1],
    ["CLEANER: kappa was redundant", "Removes parameters that add nothing. The goal is identifiability: different parameter values give different predictions, so a fit has one answer.", 1],
    ["VALID · IDENTIFIABLE", "Models that passed both checks and stay in the population.", 2],
    ["WITHOUT THE VALIDATOR", "The ablation run. Models violate behavioural constraints and relate less consistently to external cognitive measures.", 2]
  ],
  asks: [
    ["How is this interpretability of LLMs?", "It is not. The LLM is the author of the model, and the thing explained is human behaviour. \"Interpretable\" means the result is a short symbolic program that a person can read."],
    ["Is this autoresearch?", "In a narrow form, yes. An LLM proposes programs, a fit score and two filters judge them, and the loop repeats. It is the same loop shape as in the film about regressors that agents can read."],
    ["Why does identifiability matter?", "If two parameters can trade off against each other, the fit gives different values on each run. Then you cannot compare a parameter between people or relate it to a questionnaire score. Cognitive science uses the parameters as measurements."]
  ],
  gaps: "which three tasks, which LLM, the rules of the Validator, and the fit numbers."
},

"150242": {
  plain: "Ask an LLM why it labelled a sentence the way it did, and you get free text that you cannot check. This paper asks for the explanation as a program: code that takes an input and predicts the label the model itself would give. A program can be run on the whole dataset, so you can count how often it agrees with the model. Tested on three open code-capable models and eight tasks. It works on simple tasks and falls to near chance on linguistically complex ones.",
  beats: [
    "The card: the model is asked to write code that predicts its own labels on a task. The mint answer is such a program, a toy one for sentiment: return 'pos' if the word 'good' is in the input, else 'neg'. This program is the explanation. It covers the whole dataset, not one example.",
    "Three candidate programs are sampled from the model. Each is run on the task inputs. The bar shows how often its output equals the label the model itself gave: the consistency. Program 2 has the longest bar and is selected. The bar lengths are invented.",
    "The plot on the right. x: linguistic complexity of the task. y: consistency between code and model. The violet line is chance. The mint curve starts high for simple tasks and falls to the chance line for complex ones. The pink label: on hard tasks the programs get longer but not more structured, and they hard-code word patterns from the inputs. The curve is schematic.",
    "Inside the frame: three open code-capable models, eight tasks. Outside: the exact consistency per task, and closed frontier models."
  ],
  parts: [
    ["TOY EXAMPLE", "An invented prompt and a one-line program. The real prompts and tasks are not in the abstract.", 0],
    ["def predict(x)", "The code explanation: a function from input text to label, written by the same model whose labels it should reproduce.", 0],
    ["AGREEMENT WITH THE MODEL'S OWN LABELS", "Consistency: the share of inputs where the output of the program equals the model's own prediction. Computed automatically by running the code.", 1],
    ["← selected", "The candidate with the highest consistency is kept as the explanation.", 1],
    ["LINGUISTIC COMPLEXITY OF THE TASK", "The x axis: the tasks ordered by how complex their linguistic components are. The y axis is the consistency from the beat before.", 2],
    ["chance", "The consistency you get from guessing. On complex tasks the programs are often near it, across models.", 2],
    ["HARD TASKS: PROGRAMS GET LONGER", "Longer code, not more structurally complex code. It relies more and more on hard-coded patterns from the input.", 2]
  ],
  asks: [
    ["Why does it fail on complex tasks?", "The authors give two options and cannot separate them. Either LLMs are bad at writing compact descriptions of their own behaviour. Or the behaviour comes from dense, distributed computation that no short readable program can match."],
    ["Can internal states tell when the code can be trusted?", "No. The authors tried to predict consistency from internal representations and it was not reliable. So far there is no internal signal that says when a code explanation will hold."],
    ["How is this different from a surrogate like a decision tree?", "A surrogate is fitted to the outputs by an outside algorithm. Here the model writes the surrogate itself, from a prompt. So it is also a test of self-description, not only of how simple the behaviour is."]
  ],
  gaps: "which models and tasks, how many programs are sampled, and the consistency numbers."
}

});

RUSH.context({

"154036": {
  plain: "Can you train an LLM to describe its own behaviour, such as \"I refuse requests like this\"? The usual training labels are explanations of what a similar model does (the target). You would expect it to learn to describe the target. This paper finds that its explanations often fit its own current behaviour better than the target's. The authors call this introspective coupling. It needs target explanations that stay close to the model's behaviour all through training.",
  beats: [
    "Two small towers: the TARGET MODEL on the left, the TRAINED MODEL on the right. Both get the same request (\"ask\") and both refuse. On top is the explanation that the trained model writes: \"I refuse requests like this\". The gold arrow, \"trained to match\", shows where the training labels come from: they describe the behaviour of the target model.",
    "During training the behaviour of the trained model changes. Its output is now \"complies\" (gold), while the target still refuses. Now there is a real question: whose behaviour does the explanation describe? Each explanation is scored twice, against what the target does and against what the model itself does. The explanation on top now says \"I comply with requests like this\".",
    "The arrow has moved from the target to the trained model and is mint: \"describes itself\". The explanation follows the model's own behaviour, although the labels described the target. When other training shifts the behaviour at the same time, the explanations follow with no new explanation labels. Bottom label: this holds for sycophancy and refusal, and with noisy labels.",
    "Inside the frame: a target similar to the trained model, and supervision that stays compatible. Outside: very different target models, and how often the effect appears, in numbers."
  ],
  parts: [
    ["TARGET MODEL", "A model similar to the one being trained. Its predictions are the source of the explanation labels.", 0],
    ["TRAINED MODEL", "The LM that is trained to produce explanations. Which LMs are used is not in the abstract.", 0],
    ["refuses", "The behaviour of each model on the request. A toy stand-in for the tasks of the paper.", 0],
    ["its explanation", "A statement the trained model generates about how a model behaves on inputs of this type. The wording is invented.", 0],
    ["trained to match", "The supervision: explanations that are true of the target model's behaviour.", 0],
    ["the two behaviours drift apart during training", "The behaviour of the trained model changes as training goes on, so it is no longer the same as the target's.", 1],
    ["describes itself", "Faithfulness is higher when it is measured against the model's own current behaviour than against the target's.", 2],
    ["HOLDS FOR SYCOPHANCY AND REFUSAL · ROBUST TO LABEL NOISE", "Seen across several tasks. It survives when a part of the explanation labels is wrong.", 2]
  ],
  asks: [
    ["Why would it describe itself and not the target?", "The abstract reports the effect and its condition, not a mechanism. One reading: the cheapest way to produce the labels is to reuse the model's own computation for the task, as long as the labels mostly agree with it. This is my reading."],
    ["Is this real introspection?", "In a behavioural sense: the explanations track the model's own behaviour, including shifts that nobody labelled. The abstract shows no internal evidence, such as a causal link between the mechanism of the behaviour and the explanation."],
    ["What do I do with the result?", "Explanation training could be one part of post-training. You do not have to refresh the explanation labels each time the behaviour changes, as long as they stay roughly compatible."]
  ],
  gaps: "the models, the form of the explanations, how faithfulness is scored, and effect sizes."
},

"155087": {
  plain: "Concept injection: add a steering vector for a concept to the residual stream on some earlier tokens, then ask the model if something was injected. Qwen 32B answers no. But logit lens at the answer position shows that the middle layers lean to \"yes\" and the last layers weaken it. So the injection is detected inside and not reported. Add a text to the prompt that correctly explains AI introspection, and the model starts to report it.",
  beats: [
    "The slabs are the layers of Qwen 32B. The columns are tokens: two tokens of earlier text, then the question \"Was it ...?\". The gold dot is a concept vector, added to the residual stream at an earlier token: \"injected\". Light runs up, and the sampled answer at the last position is \"No.\": the model denies that anything was injected.",
    "Look at the last column, where the answer is formed. Logit lens: take the residual stream at each layer and pass it through the unembedding to see which token it would predict there. In the middle layers (mint) the reading leans to 'yes'. In the last layers (pink) the signal is attenuated, and the output stays \"No.\"",
    "The bars: the share of injections that the model reports in its sampled answers. PLAIN PROMPT: 0.3%. With accurate information about AI introspection added to the prompt: 39.9%. The output above the tower is now \"Yes.\" The small grey text: false positives rise by only 0.6%, and the mutual information between the injected concept and the concept the model names goes from 0.62 to 1.05 bits.",
    "Inside the frame: one model and nine injected concepts. Outside: other model families, and the reason why the final layers suppress the signal."
  ],
  parts: [
    ["QWEN 32B", "The one model studied: an open-weight LLM with about 32 billion parameters.", 0],
    ["concept vector", "A steering vector for one concept. Nine concepts are used. How the vectors are built is not in the abstract.", 0],
    ["injected", "The vector is added to the residual stream on earlier context tokens, before the question. Layer and strength are not in the abstract; the place in the film is a drawing.", 0],
    ["logit lens: 'yes'", "Unembed the residual stream of an intermediate layer and compare the logits of the answer tokens. In the middle layers 'yes' is ahead.", 1],
    ["attenuated", "The final layers reduce the 'yes' signal, so the sampled answer is still a denial.", 1],
    ["PLAIN PROMPT / + INTROSPECTION INFO", "Without and with a passage in the prompt that describes, correctly, how AI introspection works.", 2],
    ["INJECTIONS DETECTED IN SAMPLED ANSWERS", "Sensitivity: the share of trials with an injection where the generated answer says yes.", 2],
    ["injected ↔ named concept: 0.62 → 1.05 bits", "Mutual information between which of nine concepts was injected and which one the model names. Above zero means better than chance, so the effect is not generic noise.", 2]
  ],
  asks: [
    ["Why does a text about introspection change the answer?", "The abstract only says the effect depends heavily on context. One reading: by default the last layers push to the usual reply that nothing is unusual. The added text makes a yes plausible, so the mid-layer signal gets through. This is my reading."],
    ["Could the 'yes' be a side effect of steering noise?", "Two controls speak against it. False positives rise by only 0.6% while detection rises a lot. And the model names which concept was injected better than chance, measured as mutual information over nine concepts."],
    ["How is this different from a probe that detects steering?", "A probe is trained by you to find the vector. Here nothing is trained. The detection signal shows up in the model's own answer logits in the middle layers, and the last layers weaken it."]
  ],
  gaps: "the injection layer and strength, how the concept vectors are made, and the exact text added to the prompt."
},

"156026": {
  plain: "An LLM answers a question and adds a free-text explanation. Is the explanation faithful? That means: did the concepts it names really take part in producing the answer? NeuroFaith takes the key concepts out of the explanation text, finds them in the internal representations of the model, and intervenes on them. If removing a concept changes the prediction, the explanation was right to name it. If nothing changes, the concept was only mentioned.",
  beats: [
    "Top: a 2-hop question. To answer it you first need the country where Chopin was born, then its capital. The violet text is the model's answer with its explanation. Below, from left to right: the question, then the two concepts named in the explanation, Poland and composer, each with a bar for how active it is inside the model, then the answer Warsaw.",
    "The test, one concept at a time. First the Poland bar is set to zero (\"ablate\") and the answer breaks. Then Poland is restored and the composer bar is set to zero: the answer stays Warsaw, \"no change\". At the end of the beat you see the second step: Poland is full again, composer is empty, the output is Warsaw.",
    "The verdicts. Poland: removing it breaks the answer, so the explanation is faithful about it. Composer: removing it changes nothing, so it was named and not used. The grey line: from such tests the authors train a linear probe that flags unfaithful explanations from the hidden states, and they use steering to make explanations more faithful.",
    "Inside the frame: 2-hop reasoning and classification tasks. Outside: long free-form explanations, and the accuracy of the probe."
  ],
  parts: [
    ["TOY EXAMPLE", "An invented 2-hop question and self-explanation. Poland is the bridge entity between the two hops.", 0],
    ["2-HOP / question", "A question that needs two steps of recall. The paper also uses classification tasks.", 0],
    ["CONCEPTS NAMED IN THE EXPLANATION", "Key concepts extracted from the explanation text. Each is then located in the internal representations of the model. How that is done is not in the abstract.", 0],
    ["Poland / composer", "The two concepts of the toy case. The bar is the strength of the concept inside the model, as a drawing.", 0],
    ["ablate", "Remove the concept from the internal state during a forward pass and read the new prediction.", 1],
    ["answer breaks / no change", "The two possible outcomes of the intervention on one concept.", 1],
    ["Poland: ANSWER BREAKS → FAITHFUL", "The concept influences the prediction, as the explanation says.", 2],
    ["composer: NO CHANGE → NAMED, NOT USED", "The explanation mentions a concept that has no measurable effect on the prediction.", 2]
  ],
  asks: [
    ["How is this different from the usual faithfulness tests?", "The usual tests are behavioural: change the input and see if answer and explanation still fit. Or they look at which blocks matter, without their meaning. This test asks about semantic content: is this named concept causally used inside?"],
    ["What does the linear faithfulness probe read?", "Hidden states of the model. It is trained with NeuroFaith verdicts as labels and predicts if an explanation is unfaithful, without running the interventions. The abstract gives no accuracy."],
    ["Is composer truly unused if ablation changes nothing?", "Not for sure. Ablation can miss a concept that is stored redundantly or in a place the method did not find. \"No change\" means: not shown to be used, by this method."]
  ],
  gaps: "how concepts are located inside the model, the models tested, and all numbers."
},

"148396": {
  plain: "A theory paper with experiments. Analogies by vector addition, linear probes, SAEs and activation patching all work on LLMs. Why do they all work? The authors propose one structural hypothesis from which all four follow: activations are tensor product representations (TPRs), an idea of Smolensky from 1990. A TPR stores a structure as a sum of bindings. Each binding pairs a role (subject, object) with a filler (the word or entity in that role).",
  beats: [
    "Four labels in the corners: four interpretability methods that each tell you something about a model. Additive analogies (king minus man plus woman), linear probing, sparse autoencoders, activation patching. The question mark in the middle: what must the representations look like so that all four work?",
    "The grid is the proposal, a toy tensor product representation. Rows are roles: subject, verb, object. Columns are fillers, the possible contents. A bright cell is one binding: this role holds this filler. Each binding is the outer product of a role vector and a filler vector, and the whole activation is the sum of the bindings: Σ role ⊗ filler.",
    "Mint arrows run from the TPR to the four methods, and each label gets a ≈ sign. The authors derive each method from the TPR formula, construct that derived version, and run it on models from small toy ones to LLMs. The derived versions perform comparably to the standard ones.",
    "Inside the frame: four methods. Outside: attribution graphs and circuits, and a proof that LLMs use TPRs. That the methods follow from TPRs does not show TPRs are the only structure that explains them."
  ],
  parts: [
    ["ADDITIVE ANALOGIES", "Vector arithmetic on representations: add the difference of two words to a third and land near the fourth.", 0],
    ["LINEAR PROBING", "A linear classifier on activations that reads out a property.", 0],
    ["SPARSE AUTOENCODERS", "Dictionaries that split an activation into a sparse sum of feature directions.", 0],
    ["ACTIVATION PATCHING", "Copy an activation from one run into another and look at the change in the output.", 0],
    ["TPR: Σ role ⊗ filler", "Tensor product representation. ⊗ is the outer product of a role vector and a filler vector. The activation is the sum of these products over all roles.", 1],
    ["subject / verb / object", "Example roles. A role is a slot in a structure; the filler is what sits in the slot.", 1],
    ["≈ : DERIVED VARIANT PERFORMS COMPARABLY", "For each method a version is constructed from the TPR derivation and compared with the standard version on the same models.", 2]
  ],
  asks: [
    ["How do four methods come out of one formula?", "My sketch, not from the abstract. Changing the filler of one role adds a fixed difference vector: analogies. A role can be unbound with a linear map: probes. Each binding is one sparse component: SAE features. Swapping one binding between runs: patching."],
    ["How is this different from the linear representation idea?", "The linear hypothesis says features are directions that add up. TPR says more: what adds up are role-filler pairs, so the same filler in two roles gives two different vectors. It is a claim about how structure is composed."],
    ["What do I do with the result?", "Treat it as a hypothesis to test, not as a tool. If it holds for a model, it predicts how a probe direction, an SAE feature and a patching effect for the same variable relate to each other."]
  ],
  gaps: "which models, how roles and fillers are found in an LLM, and how close the derived variants come."
},

"148712": {
  plain: "The model here is a transformer encoder, shown on ESM-2-T6, a small protein language model. It is not about LLM internals. The goal: replace the network by a logical formula that a person can read and that gives nearly the same outputs. SAE features tell you what is present at a position, not how positions combine along the sequence. The formulas here are in linear temporal logic (LTL), a logic with operators such as \"next\" and \"eventually\" over positions.",
  beats: [
    "The slabs are the layers of ESM-2-T6, a protein language model. The columns are tokens, one letter per amino acid: M, K, V, L, S. The model puts the sequence into a class (\"class 1\"). The question is: by which rule over the positions?",
    "The gold arrow \"distil\" leads to three decision trees of growing size, TREE 1 to TREE 3, joined by arrows. Each tree gets the output of the tree before it as an extra input. This is how depth in time builds up: tree 1 tests simple facts, tree 2 can ask about the result of tree 1 at another position, and so on. The chain is fitted to reproduce the encoder.",
    "The card shows what you get: one formula, read off the trees. F ( K ∧ X L ): F means eventually, X means next. In words: somewhere in the sequence there is a K with an L right after it. This formula is a toy example. The mint label: on standard LTL learning benchmarks the recovered formulas are short and accurate.",
    "Inside the frame: transformer encoders, LTL tasks and ESM-2-T6. Outside: decoder LLMs, and how well the formula holds on long sequences."
  ],
  parts: [
    ["ESM-2-T6 · PROTEIN LM", "A transformer encoder with 6 layers, trained on protein sequences by masked-token prediction. The smallest model of the ESM-2 family.", 0],
    ["M / K / V / L / S", "Amino acids, one letter each. A protein is a string of them. This short string is invented.", 0],
    ["class 1", "The label given to the sequence, from one of the protein datasets. Which datasets is not in the abstract.", 0],
    ["distil", "Fit a simpler model to the outputs of the network. Here the simple model is a chain of decision trees.", 1],
    ["EACH TREE READS THE OUTPUT OF THE ONE BEFORE", "Iterated temporal decision trees (ITDTs): a sequence of trees where each adds one level of temporal depth. Any LTL formula can be written this way.", 1],
    ["FORMULA · TOY EXAMPLE", "An LTL formula. F: eventually, at some later position. X: at the next position. ∧: and. G, not shown, would mean always.", 2],
    ["eventually: K, with L right after it", "The same formula in words. A rule of this type could describe a sequence motif.", 2],
    ["SUCCINCT AND ACCURATE ON LTL BENCHMARKS", "Tasks where the true formula is known, so you can check that the algorithm finds it.", 2]
  ],
  asks: [
    ["Why temporal logic for a transformer?", "Theory work has linked what transformer encoders can compute to formulas of linear temporal logic over the token sequence. \"Time\" is the position in the sequence. So LTL is a natural target language for a surrogate."],
    ["How is this different from an SAE or a circuit?", "An SAE gives features per position, and a circuit lives inside the network. This gives a surrogate outside the network: a formula fitted to the input-output behaviour. It says how positions combine, but it is not a claim about the mechanism."],
    ["Could this work on a decoder LLM?", "Not shown. The algorithm is for encoders, and it is tested on formal-language benchmarks and one small protein model. Rules of natural language may not be short in LTL."]
  ],
  gaps: "which protein datasets, what the trees take as input, and how close the formula's outputs are to the model's."
},

"148804": {
  plain: "Logit lens often fails: you pass a middle-layer hidden state through the LM head and get nonsense, because middle layers do not live in the space the head reads. Tuned lens repairs this with a trained translator per layer. GEM (Geometric Embedding Mixture) changes the pre-training instead. An extra loss pushes the final hidden state to be a mixture of token embeddings, weighted by the predicted probabilities. Three small models are trained from scratch with it.",
  beats: [
    "The violet dots are token embeddings (the, cat, sat and so on), drawn flat. The outline around them is their convex hull: all points you can reach by mixing embeddings with positive weights. The pink chain L1 to L4 is the hidden state at successive layers of a standard LM. It lies outside the hull. Only the last state, near \"a\", arrives inside, where the LM head can read it.",
    "The GEM loss acts on the final state. The gold lines join it to the tokens \"a\", \"mat\" and \"on\"; a thicker line is a larger weight. The target for the final state is this weighted mix of token embeddings, with the model's own next-token probabilities as weights. The earlier layers are still drawn outside.",
    "After training with GEM the whole chain lies inside the hull (mint). So every layer can be decoded with the normal, untuned LM head: logit lens works without extra probes. The number: perplexity is up to 53% lower than with standard training, for models of 135M, 360M and 760M parameters.",
    "Inside the frame: three model sizes, all pre-trained from scratch. Outside: models with billions of parameters, and adding GEM to a model after pre-training."
  ],
  parts: [
    ["TOKEN EMBEDDINGS AND THEIR CONVEX HULL · TOY EXAMPLE", "Eight vocabulary vectors drawn flat, and the region of all their weighted averages. A real vocabulary has tens of thousands of tokens in a space of many dimensions.", 0],
    ["hidden states: outside", "Intermediate states of a standard LM lie far from the geometry of the vocabulary. That is why the LM head gives poor readings for them.", 0],
    ["final state = weighted mix", "The GEM target: the final hidden state should be close to the sum over tokens of p(token) times the embedding of that token. Self-supervised.", 1],
    ["every layer decodes with the LM head", "Direct layer-wise decoding: apply the untuned output head to any layer and get coherent tokens. The abstract also reports better causal faithfulness.", 2],
    ["up to 53%", "Best-case reduction in perplexity against standard training, on benchmarks.", 2],
    ["MODELS OF 135M · 360M · 760M", "Parameter counts of the three models pre-trained with GEM.", 2]
  ],
  asks: [
    ["How is this different from tuned lens?", "Tuned lens leaves the model as it is and trains a small map per layer to translate into the output space. GEM trains the model so that no translation is needed. The price: you must pre-train with it. You cannot apply it to an existing model."],
    ["Why would a regulariser lower perplexity?", "The abstract links it to minimising a free energy and to less anisotropy, which means the hidden states no longer crowd into a narrow cone. It gives no further mechanism. A drop of 53% is large, so look at the baselines before you trust it."],
    ["The loss is on the final state. Why do middle layers move?", "The abstract does not explain it. In a residual stream the final state is the sum of what all layers wrote, so a constraint on the end may pull the whole path towards it. This is my guess."]
  ],
  gaps: "the exact loss and its weight, the benchmarks, and how causal faithfulness was measured."
},

"150566": {
  plain: "One loss, next-token prediction, teaches an LLM syntax, word meaning and much more. When during pre-training does the loss work on which concept? The authors compare two things at each checkpoint and layer. One: the subspace where a probe finds the concept. Two: the directions in which the loss is most sensitive, summarised by a matrix called AGOP. The overlap of the two is the \"optimization engagement\". It tends to peak before the behaviour changes.",
  beats: [
    "Two arrows in the representation space of one layer, at one checkpoint. Violet: the concept subspace, the directions a probe uses to read a concept such as part of speech. Gold: the loss pressure, the directions in which a small change of the activation changes the next-token loss most. Here they point in different ways: the loss is not working on this concept now.",
    "Left: the gold arrow has turned onto the violet one. The alignment between the two is the measure, called optimization engagement. Right: a plot. The x axis is the training checkpoint, from early to late. The gold curve is the engagement for one concept: low, then a peak, then low again. The curve is schematic.",
    "The mint curve is added: the model's behaviour on tasks that need the concept. Its biggest jump comes after the gold peak. The two marks show the order: PEAK first, BIGGEST CHANGE later. On the left the gold arrow has turned away again: once the concept is learned, the loss presses elsewhere.",
    "Inside the frame: two Pythia models, 19 checkpoints, 12 tasks. Outside: other model families, and one pattern for all concepts. For some concepts the engagement stays high or peaks more than once."
  ],
  parts: [
    ["REPRESENTATION SPACE AT ONE LAYER", "Activations of one layer of Pythia-1B or Pythia-410M at one training checkpoint. The two arrows stand for two subspaces.", 0],
    ["concept subspace (probe)", "Where the concept lives now: the directions found by a probe trained for this concept at this layer and checkpoint.", 0],
    ["loss pressure (AGOP)", "Average gradient outer product: take the gradient g of the next-token loss with respect to the activation, form g gᵀ, average over inputs. Its top directions are where the loss is most sensitive.", 0],
    ["alignment = optimization engagement", "Overlap between the probe subspace and the top AGOP directions. High means the loss gradient acts on the directions that carry the concept.", 1],
    ["TRAINING CHECKPOINT", "Saved states of the model during pre-training. Pythia publishes many of them, which makes this study possible.", 1],
    ["engagement", "One value per checkpoint, for one concept and one layer.", 1],
    ["behaviour", "Performance of the model on a task tied to the concept, measured at the same checkpoints.", 2],
    ["PEAK / BIGGEST CHANGE", "The geometric signal comes first, the visible change later. The paper calls this geometric precedence.", 2]
  ],
  asks: [
    ["How is this different from probe accuracy over training?", "Probe accuracy says the concept is decodable. It does not say if the loss is acting on it. Engagement adds the gradient side: is the optimisation pressure pointed at the directions of the concept at this moment?"],
    ["Is this like the heat-capacity film?", "It is the same type of claim: an internal quantity moves before the behaviour does. There it needed no label and came from the eigenvalues of one matrix. Here you choose a concept first and need a probe for it."],
    ["Why would engagement peak before behaviour?", "The abstract only suggests that geometric changes come before visible ones. One reading: the gradient first has to build the representation along those directions, and the output can use it only after. This is my reading, and the pattern is not universal."]
  ],
  gaps: "the probe type, how the alignment is computed, which 12 tasks, and how many checkpoints the peak leads by."
}

});
