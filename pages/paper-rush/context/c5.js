"use strict";
/* Group 5: the words beside the films of scenes/g5.js. Voice and rules: SCENES.md, "The words beside the film". */
RUSH.context({

"154514": {
  plain: "This is brain decoding, not LLM internals. A person lies in an fMRI scanner and looks at photos. The goal is to write a sentence about what they saw, from the scan alone. Older methods train a map from fMRI to text with captions of the photos. MindVLM instead turns the fMRI into tokens that look like image tokens and hands them to a frozen vision-language model, which writes the caption.",
  beats: [
    "Left: a photo from the dataset (a toy grid here). The gold box is the part the subject really saw in the scanner. The caption that older methods train on describes the full photo. Right: the head and the wavy lines stand for the fMRI recording. The gold band marks that the brain responded to the crop only. So the text label talks about things the brain never saw.",
    "The mint lines are the parts of the fMRI signal that MindVLM keeps. Each is turned into a visual token (v1, v2, v3) and enters the frozen VLM on the right, in the place where image tokens normally go. The glass slabs are the VLM layers. Light runs up and the VLM outputs a caption. Only the map from fMRI to tokens is trained.",
    "The list on the left names the three VLMs that were plugged in. A mint arrow up means captions got better than what the same VLM produces from its own priors. This held for all three. The abstract gives no scores.",
    "Inside the frame: one dataset and three VLMs. Outside: other fMRI datasets and other recording types such as EEG. Also note the caption text under the film: against methods trained with text it is competitive, not better."
  ],
  parts: [
    ["FULL SCENE · CAPTIONED", "A photo from MS-COCO with a human-written caption. The Natural Scenes Dataset (NSD) reuses these photos. The caption describes the whole photo.", 0],
    ["SUBJECT SAW THIS CROP", "In the scanner only a cropped region of the photo was shown. So caption and brain signal do not describe the same thing. The paper calls this semantic loss.", 0],
    ["fMRI RESPONSE", "fMRI measures blood flow in small cubes of brain (voxels), one slow value per cube per image. The six traces are a drawing; the real input is a long vector of voxel values.", 0],
    ["KEEP THE RELEVANT EVIDENCE", "MindVLM does not regress every image feature from the scan. It extracts the cues that carry meaning. Which ones and how is not in the abstract.", 1],
    ["v1", "v1 to v3 are visual tokens made from fMRI. They sit where a VLM normally gets tokens from its image encoder. \"Subject-aware\": the map depends on whose brain it is.", 1],
    ["FROZEN VLM", "A pretrained vision-language model. Its weights are not changed. LLaVA-v1.5, Qwen2.5-VL and Gemma3 were tried.", 1],
    ["CAPTION QUALITY UP · 3 OF 3", "Caption metrics improve with each of the three VLMs, compared with what the VLM writes from its priors alone.", 2]
  ],
  asks: [
    ["How do you train this without any text?", "The dataset has pairs of image and fMRI. My reading: the fMRI tokens are trained to match what the image encoder gives for the seen image. Text appears only at the end, written by the frozen VLM."],
    ["Why must it be subject-aware?", "Two brains differ in shape, and voxel number 500 in one person is not the same spot in another. So a single shared map from voxels to tokens cannot work, and some part must be fitted per person."],
    ["How is this interpretability of LLMs?", "It is not. The thing being read is a human brain. The VLM is used as a fixed tool that turns image-like tokens into words."]
  ],
  gaps: "how relevance is scored, how many tokens are kept, the training loss, and all caption scores."
},

"155778": {
  plain: "This is vision science, not LLM internals. A texture model describes a texture (bark, gravel, cloth) by a list of statistics. To test the list you start from noise and change the image until its statistics match: if the result looks like the original, the statistics were enough. Deep versions use VGG features nobody can name. This paper uses hand-defined Gabor filters, so each statistic has a name and you can switch groups off.",
  beats: [
    "Left: the original texture, a toy pattern. Middle: the Gabor bank filters it, and the filter responses are summarised as statistics. The four mint bars are four groups (families) of those statistics. Right: a new image synthesized to have the same statistics. The pill says \"match\": the copy looks like the original.",
    "Same pipeline, one change. The third family is switched off (the gold hand, \"family off\"): its statistics are no longer matched during synthesis. The synthesized image on the right now differs from the original. The pink cells mark where. This is an ablation, like knocking out one group of features and measuring the damage.",
    "Now the fourth family is switched off instead. Only a few cells turn pink: this family mattered much less for this texture. Doing this for each family splits the quality of the synthesis into one share per family. That table of shares is the \"per-family fidelity\".",
    "Inside the frame: several texture categories, scored with perceptual metrics. Outside: images that are not textures. The abstract says quality is competitive with deep baselines and gives no numbers."
  ],
  parts: [
    ["ORIGINAL TEXTURE", "The image to imitate. A texture is an image whose look is the same everywhere, so averages over the image describe it well.", 0],
    ["Gabor bank", "A fixed set of small striped filters at several orientations and sizes. They are written by hand, not learned, and resemble cells in the first visual area of the brain.", 0],
    ["NAMED STATISTIC FAMILIES · TOY NAMES", "Groups of Gram statistics: correlations between pairs of filter responses, averaged over the image. A family is one type of pair. The four names are invented for the film.", 0],
    ["SYNTHESIZED", "An image made by optimisation: start from noise, change pixels until its statistics equal those of the original.", 0],
    ["family off", "This family is left out of the matching. The bar goes to zero.", 1],
    ["ERROR APPEARS", "Pink marks where the new synthesis differs from the original. A drawing: the paper scores whole images with perceptual metrics.", 1],
    ["PER-FAMILY FIDELITY", "How much of the synthesis quality each family is responsible for. Possible only because every statistic has a family name.", 2]
  ],
  asks: [
    ["What is a Gram statistic?", "Take two filter response maps, multiply them pixel by pixel, average over the image. That is one entry of the Gram matrix. It says which filters fire together, not where. Style transfer uses the same thing on VGG layers."],
    ["How does this relate to what I do?", "Think of it as a model where the feature dictionary is given by design, so no SAE is needed. The family ablation is the same logic as ablating a group of latents and watching the output."],
    ["Why \"neuro-inspired\"?", "Gabor filters at several scales are the standard model of early visual cortex. The paper also pools statistics over larger regions away from the centre of gaze, as peripheral vision does."]
  ],
  gaps: "the real family names, how many statistics there are, which perceptual metrics, and all numbers."
},

"155071": {
  plain: "This is about recurrent networks (RNNs), not LLMs. An RNN has one square matrix W that maps the hidden state to the next hidden state. It looks like noise. The Schur decomposition rewrites W in a rotated basis where it is upper triangular: mode 5 feeds mode 4, never the other way. But many such rotations exist. SchurMO searches among them by gradient descent for the one that shows a clean pattern.",
  beats: [
    "The grid is the recurrent weight matrix W of one RNN. Each cell is one weight: how strongly unit j drives unit i at the next time step. Brighter means larger. Every cell is filled, so you cannot see which unit drives which. The values are a drawing.",
    "The gold arrow circling the grid is a rotation of the basis. Q is an orthogonal matrix, and the grid now shows QᵀWQ: the same network, described in new coordinates called modes. Cells below the diagonal go dark. That is the Schur form. SchurMO moves Q by gradient descent, always staying orthogonal, toward a chosen target pattern.",
    "The cells just above the diagonal turn mint: one strong entry per row. Read as a wiring diagram on the right, mode 1 to mode 5 form a chain, each passing activity to the next. The gold pulse shows activity running down the chain. This is how a recurrent network can produce a sequence.",
    "Inside the frame: matrices where the authors planted a chain, band or module structure and added noise, so the right answer is known. Outside: large trained networks and real brain wiring data. Nonlinear RNNs were also tried, without numbers in the abstract."
  ],
  parts: [
    ["W · RECURRENT WEIGHTS", "The hidden-to-hidden matrix of an RNN: h(t+1) = f(W h(t) + input). Here 7 by 7 for the drawing.", 0],
    ["ROTATE THE BASIS", "Change coordinates with an orthogonal matrix Q. Lengths and angles stay the same; only the description of W changes.", 1],
    ["SCHUR FORM  QᵀWQ", "W in the new basis, upper triangular (up to 2 by 2 blocks for complex eigenvalues). Every square matrix has one. The diagonal holds the eigenvalues.", 1],
    ["mode", "A mode (mode 1 to mode 5) is one column of Q: a pattern of activity over all units. Modes are orthogonal to each other.", 2],
    ["LATENT FEEDFORWARD CHAIN", "The entries above the diagonal read as arrows between modes. A chain means each mode drives only the next one. It was hidden inside the recurrent W.", 2],
    ["planted chain, band, modular motifs", "Test matrices built by the authors: start from a known triangular pattern, hide it with a random rotation, add noise.", 3]
  ],
  asks: [
    ["Why not use eigenvectors or SVD?", "Eigenvectors of such a W are not orthogonal and hide how modes feed each other. SVD gives two different bases for input and output. Schur keeps one orthogonal basis and puts all interactions in the upper triangle."],
    ["If Schur always exists, what is there to learn?", "It is not unique. Each ordering of the eigenvalues on the diagonal gives a different triangle, and the number of orderings explodes. Most look messy. The method searches for the Q whose triangle has structure."],
    ["How does this relate to LLM interpretability?", "It is the weight-based side: find a basis in which the weights themselves are readable. It applies to one square recurrent matrix, so not directly to a transformer."]
  ],
  gaps: "the loss that defines the target motif, the matrix sizes, and how much better than the greedy baseline."
},

"151114": {
  plain: "A regression probe finds one direction in the residual stream along which, say, the year increases. But a concept can be stored as a curve that bends through several dimensions, and a single direction then catches only part of it. The Manifold Probe is a supervised probe that finds the whole curve: first which functions of the year can be read linearly, then the directions that hold them. Tested on Llama 2-7b.",
  beats: [
    "Left: each dot is one activation vector from Llama 2-7b, taken on a prompt that involves a year. The prompt on the right is a toy example of such a prompt. The violet arrow is what a normal regression probe gives you: one direction, trained so that the projection onto it predicts the year.",
    "The same dots, now shown in the subspace the Manifold Probe found. They line up along a curve: nearby years are neighbours on it. The helix is a schematic. The abstract does not say what the real shape is. The point is that the curve needs more than one dimension, so no single arrow can follow it.",
    "The gold trail is steering. An activation is moved along the curve to the place where an earlier year sits, and the forward pass continues. The completion on the right changes to an earlier year. So the model's later layers read the year from this curve. It is causal, not only decodable.",
    "Inside the frame: one model, two concepts (time and space). Steering was only shown for time. Outside: other models and other concepts."
  ],
  parts: [
    ["LLAMA 2-7B · ACTIVATIONS FOR YEARS", "Hidden-state vectors collected while the model reads text about things with a known year. One dot per example. Layer and token position are not in the abstract.", 0],
    ["TOY EXAMPLE", "A made-up prompt. The paper's prompts ask for release years of famous songs, movies and books.", 0],
    ["one probe direction", "The weight vector of a linear regression probe: activation in, year out. The baseline that this paper generalises.", 0],
    ["TIME MANIFOLD · SCHEMATIC SHAPE", "The curve along which the year is stored, inside a small subspace of the residual stream. The probe outputs that subspace and where each year lies in it.", 1],
    ["steer", "Add a vector to the activation so that it moves along the manifold to another year. Not one fixed steering vector: the shift depends on where you start and where you go.", 2],
    ["COMPLETION FOLLOWS THE STEER", "The year the model outputs moves in the direction of the steer. The abstract says \"influence\", with no success rate.", 2]
  ],
  asks: [
    ["How is this different from a normal linear probe?", "A normal probe fixes the target, the year as one number, and learns one direction. Here the targets are learned too: a set of functions of the year, each linearly readable. Together their directions span the manifold."],
    ["How is this different from an SAE?", "An SAE is unsupervised and gives many separate directions. A curved concept gets cut into pieces across several latents. This probe is supervised: you give the label (the year) and get the one subspace that holds it."],
    ["Why \"in superposition\"?", "The manifold lives in a few directions that are not aligned with neurons and overlap with other features. The probe has to pull it out of that mix."]
  ],
  gaps: "the layer and token, the manifold dimension and shape, how the feature functions are parametrised, and steering success rates."
},

"148855": {
  plain: "Toy models, not large LLMs. Small transformers and RNNs are trained to predict the next token of synthetic sequences. To predict well, a network must track what it has inferred so far about the hidden state of the process that makes the data. This paper shows that the type of process fixes the shape these tracked states form in activation space: a triangle for a classical process, a ball for a quantum one.",
  beats: [
    "Each dot is the activation vector of the trained network at one position in one sequence. The sequences come from a hidden Markov model (HMM): a machine with a few hidden states that emits a token at each step. Seen raw, the activations are a cloud with no shape.",
    "One affine map (a matrix plus an offset, fitted by linear regression) is applied to all dots. They land inside a triangle. The corners are the hidden states of the HMM. A dot's position gives the probabilities of the three states, given the tokens seen so far. That probability vector is called the belief state, and the triangle is the simplex of all possible beliefs.",
    "Three trainings, three data generators. Left: the HMM again. Middle: a process that needs a quantum state to generate; the decoded points fill a Bloch sphere. Right: a still more general process with its own shape. The readout is an affine map in all three cases, and it works for all four architectures. The outlines are schematic.",
    "Inside the frame: three synthetic generators whose correct geometry is known from theory, and four small architectures. Outside: natural language, where nobody knows the generator, and large pretrained models."
  ],
  parts: [
    ["ACTIVATIONS · TRAINED ON A HIDDEN MARKOV PROCESS", "Hidden activations of a small sequence model trained from scratch on next-token prediction. One dot per context. Which layer is not in the abstract.", 0],
    ["AFFINE MAP", "y = Ax + b, fitted from activations to the known belief vectors. It is a linear probe with a vector target.", 1],
    ["CLASSICAL HMM → BELIEF SIMPLEX", "For an HMM the best predictor keeps a probability distribution over hidden states. Three states give a triangle. The network's activations hold it linearly.", 1],
    ["QUANTUM PROCESS → BLOCH SPHERE", "A generator described by a quantum state that is measured to emit tokens. Its predictive state is a Bloch vector: a point in a ball. No finite HMM produces these sequences.", 2],
    ["GENERALIZED → PREDICTIVE VECTOR", "A generator beyond quantum (\"generalized probabilistic\"). The predictive state is still a short vector, but it is neither a probability vector nor a quantum state.", 2],
    ["SAME AFFINE READOUT · 4 ARCHITECTURES · SHAPES SCHEMATIC", "Transformer, LSTM, GRU and vanilla RNN all show the result. The same type of probe is used everywhere. The drawn outlines are not the paper's plots.", 2]
  ],
  asks: [
    ["What is the claim beyond \"a probe works\"?", "The probe target is not a label someone picked. It is the minimal state needed to predict the future, derived from theory. The claim is that the generator class decides its geometry, and networks learn that geometry."],
    ["What is a Markov baseline here?", "A model that predicts the next token from the last few tokens only. It would need a very long window to match. The compact non-classical state fits the activations far better, the abstract says."],
    ["What does this mean for real LLMs?", "It suggests that feature geometry (circles, simplices, curved manifolds) may follow from the structure of the data, not from the architecture. For language this is a hypothesis; it was not tested."]
  ],
  gaps: "model sizes, which layer is decoded, the fit numbers, and the exact definition of the three processes."
},

"150014": {
  plain: "This is physics plus weight-space learning, not LLM internals. A lattice field theory is a grid of numbers with a probability rule set by a few coupling constants. For each setting of the couplings, physicists train a small generative network (a normalizing flow) to sample grids. JEPAWG learns to output the weights of such a flow directly from the couplings. Its latent space then shows physics, such as where the phase transition lies.",
  beats: [
    "Left: one sample of the field on a 6×6 lattice. Each cell is a field value, light or dark for up or down. The gold slider is the coupling: it sets how strongly neighbours agree. For each slider position a separate flow network is trained to produce such samples. Right: every dot is the full weight vector of one trained flow. Seen raw, the dots are a cloud.",
    "JEPAWG is trained on pairs of coupling and flow weights. It embeds both in one latent space and learns to go from the coupling to the weights. The dots are now shown in that latent space, and they fall into an ordered sheet. The grid shape is a schematic for \"low-dimensional and smooth\".",
    "The dots are now coloured in two groups, and the gold plane between them marks the phase transition region: on one side the lattice is ordered (all cells agree, like a magnet), on the other it is disordered. This was read from weights only, with no physics simulation. The number on the right says the position of the transition moves with lattice size the way 2D Ising theory predicts.",
    "Inside the frame: one simple theory with one scalar value per site, on 6×6 and 8×8 lattices. Outside: larger lattices and gauge theories, which are the ones physicists care about most."
  ],
  parts: [
    ["LATTICE FIELD · 6×6", "One configuration: a field value on every site of a grid. The theory gives a probability to each configuration (the Boltzmann distribution).", 0],
    ["COUPLING", "A constant in the probability rule. Sweep it and the typical configuration goes from random to ordered. The \"bare parameters\" of the abstract.", 0],
    ["train a flow per coupling", "A normalizing flow is an invertible network that turns noise into samples with a known probability. One flow is trained for each coupling value.", 0],
    ["FLOW WEIGHTS, ONE POINT PER COUPLING", "The dataset of this paper: each data point is all the weights of one trained flow, flattened into a vector.", 0],
    ["JEPAWG LATENT SPACE", "The space inside the weight generator. JEPA means it is trained to predict the embedding of the weights from the embedding of the coupling, not the raw weights.", 1],
    ["phase transition region", "The coupling range where the system switches between ordered and disordered. In the latent space the flows from the two sides separate.", 2],
    ["ν ≈ 1", "A critical exponent. On a lattice of side L the transition point is shifted by an amount that shrinks like L to the power −1/ν. For the 2D Ising class ν is 1.", 2]
  ],
  asks: [
    ["What is a hypernetwork?", "A network whose output is the weights of another network. Here: couplings in, flow weights out. You can ask it for a coupling it never saw and get a ready sampler."],
    ["Why is this in an interpretability track?", "The physics is known, so there is ground truth for what the weights should encode. The authors use that to check whether structure read from weights is real. The nets are tiny flows, not LLMs."],
    ["What are the \"weight-space incongruences\"?", "Two trainings with different seeds give different weights for the same function, for example with hidden units permuted. Mixing seeds makes weight space messy. JEPAWG stays robust to that, better than PCA, AE and VAE."]
  ],
  gaps: "the flow architecture, the size of the weight vectors, the number of couplings, and how the transition region is read from the latent space."
}

});

RUSH.context({

"150119": {
  plain: "Continual learning: a language model is trained on task 1, then task 2, then task 3, without seeing old data again. Accuracy on task 1 drops, and people call it catastrophic forgetting. But the accuracy is measured through the output head. This paper measures the same model in three ways and shows that most of the drop sits in the head, not in the hidden representation. It is the same pattern as a probe reading what the unembedding misses.",
  beats: [
    "The glass slabs are the layers of one language model, the backbone. Here the three columns stand for three tasks learned one after another, not for tokens. Light runs up each column in training order. After the third task the model is tested on task 1 again and fails: the red pill on top.",
    "A line leaves the top of the backbone and splits into three arrows. These are three ways to read the same frozen hidden states on old-task data. Pink: the head that was trained along with the tasks. Mint: a new linear classifier trained now on those hidden states. Violet: no classifier at all, only clustering the hidden states and checking if the classes fall into separate groups.",
    "Each pillar shows how much forgetting that reading reports. The head says severe. The fresh probe says near zero: the information is still there. Clustering says medium: the representation did drift somewhat. Then the pink pillar turns gold and shrinks. That is head-only tuning: the backbone stays fixed, only the head is trained again, and most of the lost accuracy returns.",
    "Inside the frame: encoder and decoder language models, with new classes arriving over time. Outside: vision backbones, and the size of the gap. The abstract describes the pattern in words only."
  ],
  parts: [
    ["BACKBONE · TASKS LEARNED IN ORDER", "The language model without its output layer. It is fine-tuned on one task after another. Which models is not in the abstract.", 0],
    ["task 1 ✗", "After the last task, test examples of the first task are classified wrongly. The usual evidence for forgetting.", 0],
    ["TRAINED HEAD", "The classifier or LM head that was trained together with the backbone through all tasks. What you would deploy. Its accuracy is the standard metric.", 1],
    ["FRESH PROBE", "A new linear classifier fitted on the final backbone's hidden states, with labels of all tasks. It measures what is still linearly readable.", 1],
    ["CLUSTER TEST", "Cluster the hidden states without labels and score how well clusters match classes. Five algorithms and three metrics were used. No trained readout at all.", 1],
    ["FORGETTING REPORTED · SCHEMATIC HEIGHTS", "How much old-task performance was lost according to each reading. The field calls it backward transfer (BWT). Heights are drawn, not data.", 2],
    ["HEAD-ONLY TUNING", "The paper's JLT, Just LM-Head Tuning: freeze the backbone, train only the head again. What it recovers was never lost in the backbone.", 2]
  ],
  asks: [
    ["Why does the old head fail if the information is still there?", "While learning task 3 the head's weights move toward the new classes and the backbone features shift a little. The old readout directions no longer line up with where the old classes now sit. Head and backbone are mismatched."],
    ["Why three readings and not only the probe?", "A probe is trained with labels, so it can find information that no simple readout would use. Clustering has no training, so it is stricter. The truth lies between the two: some real drift, much less than the head suggests."],
    ["What do I do with this?", "When a paper reports forgetting, ask where it was measured. And before building a method against forgetting, try to retune only the head first."]
  ],
  gaps: "which models and tasks, all numbers, and how head-only tuning gets its training data for old tasks."
},

"150193": {
  plain: "This is about how networks are trained, not about LLM internals. Backpropagation needs one global error signal sent back through all layers. A local learning rule updates a layer using only quantities present at that layer, as a synapse in the brain must. The Hebbian rule is the classic example. This paper searches for such rules automatically and gets them as short formulas, so a person can read what the rule is.",
  beats: [
    "The glass slabs are the layers of a small network, bottom to top. x₁ to x₃ are inputs. First light runs up: the forward pass. On top the output is compared with the target, which gives one number, the global loss. Then pink runs down through every layer. That is backpropagation: each layer's update depends on everything above it.",
    "Now each layer has its own mint dot: a local loss computed only from that layer's weights and activations. On the right is how one such loss is built. The prism is not an SAE here. It stands for a dictionary: a long list of candidate terms. The local loss is a weighted sum of them, and regression sets the weights. Three terms light up; the rest get weight zero.",
    "Mint light runs up and nothing runs down. Each layer follows the gradient of its own local loss. The global loss still falls, and the pill on top says the classification accuracy comes close to what backpropagation reaches on the same small network.",
    "Inside the frame: small multilayer networks on minimal datasets, for three task types. Outside: deep or large networks and standard benchmarks. So this is a proof that such rules can be found, not a replacement for backprop today."
  ],
  parts: [
    ["SMALL MULTILAYER NET", "A small network with a few layers. Sizes and datasets are not in the abstract beyond \"small\" and \"minimal\".", 0],
    ["global loss", "The usual training loss computed at the output, for example classification error. Backprop sends its gradient to all layers.", 0],
    ["local loss", "One scalar per layer (local loss 1 to 4), a function of tensors available at that layer only. The layer's weights follow its gradient.", 1],
    ["DICTIONARY OF MONOMIALS", "All products of the local tensors up to some degree, contracted to a single number (a trace). Built with Penrose notation, where tensors are nodes and shared indices are lines.", 1],
    ["FEW TERMS KEPT", "The regression gives most monomials a zero coefficient. What remains is a short polynomial you can write down and read.", 1],
    ["≈ backprop accuracy", "Accuracy with the discovered local rules is comparable to backpropagation in the tested classification setup. No number in the abstract.", 2],
    ["NO BACKWARD PASS", "During training with the found rule no error is sent down. Finding the coefficients in the first place does use the global loss.", 2]
  ],
  asks: [
    ["How can local losses lower a global loss?", "The coefficients are chosen so that the local gradients, taken together, point in a direction that reduces the global loss. It is a search over rules with the global loss as the judge. Why a sparse rule suffices is an empirical finding."],
    ["Where is the interpretability?", "In the rule, not in the network. Other methods learn the update rule as an MLP, which is a black box. Here the rule is a formula with a few named terms."],
    ["Why would anybody want this?", "Two reasons from the abstract: hardware where a backward pass is expensive, and neuroscience, where real synapses cannot receive a global gradient."]
  ],
  gaps: "which tensors count as local, the discovered formulas, network sizes, datasets and accuracies."
},

"151099": {
  plain: "The model is a vision model in continual learning: it learns task 1, then more tasks, and gets worse on task 1. The usual question is how much accuracy was lost. This paper asks what happened to single concepts inside. It trains an SAE on the activations after task 1 and keeps it fixed as a ruler. After later tasks many old latents no longer fire. The paper tests whether those concepts are erased or only moved.",
  beats: [
    "The beam on the left is an activation vector of the vision model. The prism is an SAE trained on such vectors after task 1. The dots are its latents; three stand for concepts of task 1. Then the model learns up to task 4 and the same SAE is applied to the new activations. The three latents go dark. From the SAE's view the concepts are gone.",
    "The gold ball on the beam is a linear map. It is fitted to carry the new activations (after task 4) back to where the old ones were (after task 1). Then the same SAE reads the mapped vectors. Concept A and concept B fire again. One latent stays dark: that one is not recovered by any linear map.",
    "The plot on the right: left to right is the number of tasks learned, up is the share of old concepts still found. Pink is reading the new activations directly with the old SAE: it falls fast. Mint is with the linear map in between: it stays high. The curves are schematic.",
    "Inside the frame: vision models in supervised continual learning. Outside: recovery with a nonlinear map, which could find more or could invent structure, and language models."
  ],
  parts: [
    ["vision model", "The network that is trained on tasks in sequence. The beam is its activation at one layer. Architecture and layer are not in the abstract.", 0],
    ["SAE FIT ON TASK 1 · TOY LABELS", "An SAE trained once, on activations of the model after task 1, then frozen. The paper calls this a task-anchored latent space. Names like concept A are invented.", 0],
    ["AFTER TASK 4", "The model has now been trained on later tasks. Its activations for task-1 images have changed.", 0],
    ["CONCEPTS DELETED?", "Apparent concept deletion: old latents stop firing on the new activations. \"Apparent\" because the SAE expects the old coordinate system.", 0],
    ["LINEAR MAP", "A matrix fitted from new activations to old activations on the same images. If a latent fires again after it, the concept is called recoverable.", 1],
    ["OLD CONCEPTS", "The vertical axis: how many task-1 latents can still be found. No units; the abstract has no numbers.", 2],
    ["direct", "Decodability without the map: how well the concept is read from the new activations as they are. This gets worse with every added task.", 2]
  ],
  asks: [
    ["Why does a latent die if the concept is still there?", "An SAE encoder looks along fixed directions with fixed thresholds. If later training rotates or rescales the representation, the same information sits in other directions and the old encoder misses it."],
    ["Is this the same finding as the head-versus-probe papers?", "The same idea, one level finer. Those say the class label is still linearly readable. This one says it per SAE latent, and separates three cases: gone, recoverable by a linear map, directly decodable."],
    ["What is the catch?", "The linear map is fitted with data from the old task. So \"recoverable\" means the information exists, not that the model can use it by itself."]
  ],
  gaps: "the model, the layer, the benchmark, the exact definitions of the three measures, and all numbers."
},

"151738": {
  plain: "The linear representation hypothesis says concepts are directions in activation space. The usual evidence is a linear probe with high accuracy. This paper says that is too weak: a probe only shows the concept can be read out. It does not show the concept is one of the main directions the representation is built from. The authors add three stricter tests. They run them on vision encoders, not on LLMs.",
  beats: [
    "Each dot is the activation vector for one input. Violet dots have the concept, blue dots do not. The cloud is a flat pancake: wide left to right, with the two colours stacked in two thin layers. The gold plane is the linear probe. It separates the layers almost perfectly, so the probe accuracy is high. A toy picture.",
    "Two arrows are drawn on the same cloud. Violet, \"top variance\": the direction in which the activations differ most. Mint, \"concept direction\": the probe's direction. The mint arrow is short, because the two layers are close together. The concept is a small ripple on a big structure. The list on the right names the three tests that can see this.",
    "Two pillars. Violet: how linear the concept looks if you only run a forward probe. Mint: how it looks under the three strict tests. The second is lower. The paper's summary: pretraining does produce real structure, but the probe reading systematically overstates how much. Heights are schematic.",
    "Inside the frame: a simulation where the true structure is known, and pretrained vision encoders on the authors' own benchmark. Outside: language models and SAE features, which is where you would want to know this."
  ],
  parts: [
    ["TOY PICTURE · VIOLET = CONCEPT ON, BLUE = OFF", "A made-up cloud of activations. In the paper they come from vision encoders on SVG-World images.", 0],
    ["PROBE ACCURACY: HIGH", "A linear classifier from activation to concept label. The paper calls this the forward direction: representation in, concept out.", 0],
    ["top variance", "The first principal component of the activations. The strong hypothesis says concepts should be among such privileged directions.", 1],
    ["REVERSE PREDICTIVITY", "Go the other way: predict the activations from the concept labels. It is high only if the concepts explain much of what the representation does.", 1],
    ["SPECTRAL CONCENTRATION", "How much of the concept sits in the leading directions of variance, and how much is spread thin over many small ones. My reading of the name.", 1],
    ["OUT-OF-DISTRIBUTION TRANSFER", "Train the probe on one visual style, test on another style of the same content. A real concept direction should survive the change.", 1],
    ["FORWARD PROBE / STRICT TESTS", "The same concept judged two ways. The gap is the paper's result.", 2]
  ],
  asks: [
    ["Why is the test called asymmetric?", "A probe maps many dimensions to one label, which is easy in high dimension: almost any labelling of a few thousand points is nearly separable. Mapping from the label back to the activations is hard. Easy one way, hard the other."],
    ["Does this attack SAEs and steering?", "It questions the evidence, not the tools. If a concept is readable but not a main direction, an SAE may not give it a latent of its own and a steering vector along the probe direction may do little. The paper did not test LLMs."],
    ["What is SVG-World?", "A benchmark by the authors: images drawn by a program, so every factor is known, and each scene is rendered in paired visual styles. That gives ground truth and a clean distribution shift."]
  ],
  gaps: "the formulas of the three diagnostics, which vision encoders, and all numbers."
},

"151808": {
  plain: "This is signal processing, not LLM internals. But it is sparse dictionary coding, the idea behind SAEs. You explain a signal as a sum of a few atoms from a dictionary, for example sine waves at fixed frequencies. If the true frequency lies between two dictionary entries, the signal gets smeared over many atoms. Continuous Dictionary Pursuit lets each atom tune its own parameters by gradient descent, so one atom can fit exactly.",
  beats: [
    "Top: the signal, a single sine wave (toy example). Below: the frequency axis. Each tick is one atom of a fixed dictionary, a sine at that frequency. The dashed line marks the true frequency of the signal, between two ticks. The pink sticks are the weights that classical matching pursuit gives the atoms. Many atoms get weight, although the signal is one tone. That spread is leakage.",
    "The pink sticks are gone. One gold atom is placed on the axis. Its frequency is not tied to a tick: it is a free number. Gradient descent on the reconstruction error moves it sideways until it sits on the dashed line. \"Atom slides\" is that movement.",
    "The atom is on the true frequency and turns mint. On top, the mint curve is the reconstruction from this one atom, lying exactly on the signal. One atom instead of eleven, and its parameters are the physical description of the signal: this frequency, this amplitude.",
    "Inside the frame: synthetic and real signals, with atoms from the paper's library. Outside: signals that are not a sum of library atoms. For those, leakage can come back in another form."
  ],
  parts: [
    ["SIGNAL · TOY EXAMPLE", "A time series to decompose. Here one sine wave. In the paper: synthetic signals and real datasets, not named in the abstract.", 0],
    ["FREQUENCY · TICKS ARE THE FIXED DICTIONARY ATOMS", "A classical dictionary holds one atom per grid point. The grid is chosen before seeing the data.", 0],
    ["true frequency", "The frequency the signal really has. Known here because the example is synthetic.", 0],
    ["LEAKAGE", "Spectral leakage: energy of one tone appears at many dictionary entries because no entry matches it. The same thing you see in an FFT of an off-bin tone.", 0],
    ["atom slides", "The atom is a formula, such as amplitude times sine of frequency times time plus phase. Its parameters are optimised directly. Atoms are added one by one, greedily.", 1],
    ["1 atom, exact", "After fitting, the atom's parameters equal the true ones. The abstract says exact mathematical components are recovered for the atom families considered.", 2],
    ["SIGNAL · RECONSTRUCTION ON TOP", "The sum of the fitted atoms drawn over the original signal. With one atom it already matches.", 2]
  ],
  asks: [
    ["How does this relate to SAEs?", "An SAE is also a finite dictionary. A feature that varies continuously, such as a position on a curve, gets split over several latents. That is the same grid problem. This is my comparison; the paper is about time series."],
    ["What atoms are in the library?", "Periodic ones (sines), trends, and transients (short events). Also functions with jumps, handled by a trick the authors call spectral annealing. The abstract does not explain it."],
    ["What is the forecasting result?", "The extracted atoms are used as training targets for sequence models, from simple components to the full signal. This curriculum gives better forecasts than plain end-to-end training, the abstract says, without numbers."]
  ],
  gaps: "the datasets, the atom budget, what spectral annealing does, and all numbers."
},

"151899": {
  plain: "This is not about LLMs and not about reading a model. An implicit neural representation is a small MLP that stores one signal: you give it a pixel coordinate and it returns the colour. How well it fits depends on the activation function. Here every neuron gets an activation whose shape is learned: a fixed base plus a few sine harmonics with trainable amplitudes. The fit gets better on audio, images and 3D scenes.",
  beats: [
    "The panel shows the activation function of one neuron. Left to right is the pre-activation, the number going into the neuron. Up is what comes out. In networks that fit signals this is often a sine, as drawn. Every neuron has this same fixed shape; only the weights before it are trained.",
    "The curve changes shape and turns mint: it is now learned. The thin violet line behind it is the old fixed curve. The gold pillars are what was added: a₂ to a₅ are the amplitudes of faster sine waves (harmonics) summed on top of the base curve. These amplitudes are trained by gradient descent together with the weights. The values are toy values.",
    "The plot on the right explains why training gets easier. Left to right: directions in function space, sorted so that those gradient descent learns fastest come first. Up: how much of the target signal is covered so far. Mint (LSA) rises faster than violet (fixed): more of the target lies in the fast directions. Schematic curves.",
    "Inside the frame: four signal-fitting tasks. Outside: anything else, such as classification or language. And the caption matters: the network cannot represent more functions than before. It only reaches them more easily."
  ],
  parts: [
    ["FIXED ACTIVATION OF ONE NEURON", "The nonlinearity applied to a neuron's input. In SIREN-type networks a sine. The same for all neurons and never trained.", 0],
    ["PRE-ACTIVATION", "The weighted sum of the previous layer's outputs plus bias, before the nonlinearity.", 0],
    ["LEARNED ACTIVATION OF ONE NEURON", "LSA, learnable spectral activation: base function plus a truncated Fourier series. \"Residual\" means the series is added to the base, so it starts as the old activation.", 1],
    ["HARMONIC AMPLITUDES LEARNED · TOY VALUES", "The coefficients of the added sine terms. Given the pre-activations, the loss depends on them in a simple linear way, which makes them easy to train.", 1],
    ["NTK EIGENMODE (LEADING FIRST)", "The neural tangent kernel describes how gradient descent changes the network's output. Its top eigenmodes are the patterns learned fastest.", 2],
    ["TARGET ENERGY CAPTURED", "The share of the target signal that lies in the first modes. Higher early means the target is aligned with what the network learns fast.", 2]
  ],
  asks: [
    ["Why is this in an interpretability collection?", "Only loosely. The claim is a clean split of roles: weights select features, activation coefficients shape the frequency content. You can read the coefficients of a neuron as its spectrum. Nothing here explains a trained LLM."],
    ["How is this different from positional encodings or SIREN?", "Those change which frequencies enter the network. LSA changes how each neuron combines frequencies inside. The abstract argues that for signals with local detail the second is the bottleneck."],
    ["Is this like a KAN?", "Related idea: learn the shape of the nonlinearity instead of fixing it. Here the shape is a short Fourier series on top of a normal MLP neuron. The abstract does not make the comparison; it is mine."]
  ],
  gaps: "how many harmonics, whether they are shared per neuron or per layer, the base activation, and all quality numbers."
}

});

RUSH.context({

"152682": {
  plain: "This is symbolic regression, not LLM internals. You have a table of inputs and outputs and want the formula that produced it, like a physicist fitting a law. Classical methods search through formulas one by one, which is slow. SMILE trains a small network whose units are math operations (sine, product, identity, log, exp), then prunes it and rounds its constants. What is left of the network is the formula.",
  beats: [
    "The dots are data points: an input on the horizontal axis, a measured output on the vertical axis, with noise. A toy example. On top is the question: which formula y = f(x) made these points? The number of possible formulas grows explosively with length, so trying them all is hopeless.",
    "Left: the network SMILE trains. x₁ and x₂ are the input variables. Each node in the middle applies one named operation to a weighted sum of the inputs: sin, × (product), id (pass through), log, exp. y is a weighted sum of the middle nodes. The weights are trained by gradient descent on the data. Before this, a first stage analyses the data to choose how the units are stacked.",
    "Three middle nodes get a pink cross: their weights were small, so they are pruned. The mint part that remains is sin and ×. The gold tag shows the last step: a learned weight of 0.4998 is rounded to ½. The network now reads as the formula on the right, and its curve (mint) runs through the dots.",
    "Inside the frame: SRBench, the standard benchmark, with problems where the true formula is known and problems from real data. Outside: formulas that need operations other than these five. Those cannot come out of this network."
  ],
  parts: [
    ["NOISY DATA · TOY EXAMPLE", "Input and output pairs with noise added. In the paper the data comes from SRBench problems. The film's points are made up.", 0],
    ["y = ?", "The unknown closed-form expression. The goal is the exact formula, not only a good fit.", 0],
    ["NET WITH READABLE ACTIVATIONS", "A network where each unit is a math operation instead of a ReLU. Any path through it can be written as an expression.", 1],
    ["sin", "One of five unit types that give the method its name: Sine, Multiplication, Identity, Logarithm, Exponential. The film shows one unit of each.", 1],
    ["0.4998 → ½", "Rounding: after pruning, the remaining coefficients are re-optimised and snapped to exact constants. An invented example value.", 2],
    ["y = ½·sin(x₁) + x₁·x₂", "A made-up result that shows the form of the output: a short expression with exact constants.", 2]
  ],
  asks: [
    ["How is this different from a KAN or from just fitting an MLP?", "An MLP fits the data but its weights do not read as a formula. Here the unit types are fixed math operations, so the pruned net is the formula. KANs learn a free curve per edge; SMILE fixes the curves to five known functions."],
    ["What is the \"structural analysis\" stage?", "Before training, SMILE tests the data for compositional structure, for example whether the target splits into parts that can be fitted separately. This sets the network layout. The abstract does not say how the test works."],
    ["What do the results say?", "At the highest noise levels it recovers the exact formula more often than the compared methods. It also finds simpler expressions in a fraction of the time. No numbers are in the abstract."]
  ],
  gaps: "how the structure analysis works, the network depth, the pruning rule, and all benchmark numbers."
},

"153515": {
  plain: "This is chemistry, not LLM internals, but an SAE appears at the end. An infrared spectrum shows which light frequencies a sample absorbs. Each chemical bond absorbs at its own frequencies, so the spectrum is a fingerprint. For a mixture of liquids you want the spectrum of each ingredient. SLOT-IR is a network that splits the mixture into one embedding per ingredient. An SAE on those embeddings checks that it learned real chemistry.",
  beats: [
    "The curve is the infrared spectrum of a liquid mixture, a toy example. Left to right is wavenumber, the frequency of the light. Up is how much light is absorbed. The peaks come from several molecules at once. In a liquid the molecules pull on each other, which shifts and reshapes peaks. So the mixture is not the plain sum of the pure spectra, and linear unmixing fails.",
    "The mixture spectrum goes into the network and comes out as three boxes: slot 1, slot 2, slot 3. A slot is one embedding vector, meant to hold one ingredient. Each slot is then decoded alone (the arrows) into its own spectrum on the right. Three slots, three predicted pure spectra. The colours only tell the slots apart.",
    "Two results. The mint line on top: on identifying the ingredients of two- and three-component mixtures, SLOT-IR beat every baseline. The gold tags: an SAE was trained on the slot embeddings, and its features line up with functional groups, for example one feature for the C=O bond. The tags sit at the peak such a group would produce. Toy labels.",
    "Inside the frame: one benchmark of annotated spectra, with two or three ingredients. Outside: mixtures of four or more. The abstract reports no numbers."
  ],
  parts: [
    ["MIXTURE SPECTRUM · TOY EXAMPLE", "Absorbance of a liquid mixture measured across infrared frequencies. The input of the model: one curve, stored as a vector.", 0],
    ["WAVENUMBER", "The horizontal axis of an IR spectrum: the number of light waves per centimetre. Higher wavenumber means higher frequency.", 0],
    ["slot", "Slot 1 to slot 3: separate embedding vectors, one per ingredient. The idea comes from slot attention in vision, where each slot binds to one object in an image.", 1],
    ["C=O", "A functional group: a small group of atoms (here carbon double-bonded to oxygen) with a known absorption band. O-H is another. Chemists read spectra by these bands.", 2],
    ["SAE FEATURES ↔ FUNCTIONAL GROUPS · TOY LABELS", "A BatchTopK SAE trained after the fact on the frozen slot embeddings. Its latents were tested against known groups, with statistics and with interventions.", 2],
    ["BINARY + TERNARY MIXTURES: BEST OF ALL BASELINES", "The task score: naming the ingredients of mixtures with two or three components. Better than all compared methods.", 2]
  ],
  asks: [
    ["Where does the SAE sit, and why is it there?", "On the slot embeddings, with the model frozen. It is a check, not part of the method: if a latent fires exactly when the molecule has a certain group, the model uses chemistry and not a dataset shortcut."],
    ["What is the two-stage training?", "First the model learns, for single molecules, to turn a gas-phase spectrum into a liquid-phase one. Gas spectra are clean; liquids add the interaction effects. Then the full unmixing model is trained on mixtures."],
    ["What is the \"causal analysis\" of SAE features?", "The abstract only names it. The usual meaning: change a latent and check that the decoded spectrum changes at the band of that functional group. This is my reading."]
  ],
  gaps: "the benchmark name, the slot and SAE sizes, how the causal test is done, and all numbers."
},

"153679": {
  plain: "This is about scientific sensor data, not LLMs. Many sensors record one system, and behind them are a few hidden causes. Causal representation learning can recover such hidden variables with guarantees, but then nobody knows what each one means. MOSAIC uses the fact that the sensors have names. It learns hidden variables and, for each, the small set of sensors it drives. The sensor names then explain the variable.",
  beats: [
    "Eight wavy lines: eight sensors recording the same system over time, s1 to s8. Each sensor has a known physical meaning, such as a temperature or a distance. A toy example. The question: which sensors move together because they report the same hidden cause?",
    "Left, three balls: the latent variables z₁, z₂, z₃ that the model learns. The curved lines are the decoder: which latent helps to rebuild which sensor. The gold band on the signals marks a regime change, a period where the system runs under another condition. How each latent behaves differently across regimes is what lets the model tell the latents apart.",
    "The lines and sensors take the colour of their latent. z₁ drives s1 to s3, z₂ drives s4 and s5, z₃ drives s6 to s8. Each group is a module. Because the sensors have names, you read what z₁ is from its three sensors. The top text lists the five datasets where the groups agreed with what domain experts know.",
    "Inside the frame: five scientific datasets. Outside: a score for how well the groups match expert knowledge (the abstract only describes the match), and real tokamak data; the tokamak set is synthetic."
  ],
  parts: [
    ["8 NAMED SENSORS · TOY EXAMPLE", "The observed variables. In the paper: distances between parts of an RNA molecule, climate indices, sensors of a chemical plant. Each is a named physical quantity.", 0],
    ["LATENT CAUSES", "The latent variables of a temporal VAE: an autoencoder over time series whose latents follow their own dynamics. Three here; the real number is not in the abstract.", 1],
    ["regime change", "A known switch of operating condition. Identifiability theory needs such variation: latents are separated by how their statistics change between regimes.", 1],
    ["z₁", "One latent (z₁ to z₃). Identifiable means: under the paper's assumptions it equals a true hidden variable, up to reordering and rescaling of each latent.", 1],
    ["5 DATASETS: RNA DYNAMICS · SOLAR WIND · ENSO", "RNA molecular dynamics, solar wind, El Niño climate data (ENSO), the Tennessee Eastman chemical process benchmark, and a synthetic fusion reactor (tokamak) benchmark.", 2]
  ],
  asks: [
    ["How is this different from an SAE?", "An SAE has many latents, a linear decoder and no guarantee. MOSAIC has few latents and an additive decoder: each sensor is a sum of one nonlinear function per latent. Sparsity is on which sensors a latent touches, not on when it fires."],
    ["Why does the decoder have to be additive?", "If a sensor is a sum of separate functions of single latents, you can ask of each latent \"does it affect this sensor at all?\". That set is its support. The paper proves the supports can be recovered. With a free decoder this question has no clean answer."],
    ["How is this interpretability of LLMs?", "It is not. It is interpretable-by-design modelling of measurements. The link to your field is the question it answers: how to give meaning to a latent without labelling it afterwards."]
  ],
  gaps: "the assumptions of the proofs, the number of latents, how regimes are defined per dataset, and any quantitative match."
},

"155052": {
  plain: "This is time-series modelling, not LLM internals. Some processes only go forward: a bearing wears out, a robot completes a task. You want one number that says how far along the process is. STEP trains an embedding of short time windows so that the windows line up on paths from a start point to end points. Position on the path is then the progress, readable without any label for wear.",
  beats: [
    "Each dot is one short window of sensor data, placed by a normal encoder in a 2D latent space. Windows from early and late in the process are scattered everywhere. You cannot point at the picture and say where the machine is in its life.",
    "After STEP training the same dots lie on two curved paths. The three gold balls are prototypes: fixed vectors placed in the latent space before training, never moved. One is the start, two are possible end states. The training loss pulls each window toward the path, between start and end, in the order of time. Dot colour goes from violet (early) to mint (late). A toy example.",
    "A mint ball runs along the upper path from START to END STATE A: one run of the process seen over time. The bar below fills as it moves. That bar is the progress indicator: a number computed from where the point sits between the prototypes. A plain linear regression on such indicators predicts about as well as deep models.",
    "Inside the frame: three domains. Outside: processes that can go back, such as a machine that is repaired. The method assumes one direction. The abstract gives no scores."
  ],
  parts: [
    ["LATENT SPACE · ONE POINT PER TIME WINDOW", "The output of an encoder network applied to a slice of the multichannel time series. Low-dimensional; drawn in 2D.", 0],
    ["LATENT SPACE · PROTOTYPES ARE FIXED · TOY EXAMPLE", "The same space after training with STEP. The anchors are set by hand, the data arranges itself around them.", 1],
    ["START", "A prototype vector for the initial state, for example a new machine. Fixed, not learned.", 1],
    ["END STATE A", "A prototype for one final state, for example one failure type or a completed task. END STATE B is a second one. How many there are per dataset is not in the abstract.", 1],
    ["PROGRESS INDICATOR", "A number computed from the latent position relative to the prototypes, for example how far along the path from start to end. No wear label is used to train it.", 2]
  ],
  asks: [
    ["What is contrastive about the training?", "A contrastive loss pulls some pairs of embeddings together and pushes others apart. Here the pairs come from time: no labels, only which window came before which. The exact pairing rule is not in the abstract."],
    ["Why is a linear regressor the key evidence?", "It is the probe argument you know. If a linear model on the indicators matches deep nets on forecasting, the state of the process is stored in a simple, geometric form in the embedding."],
    ["How does this relate to LLM interpretability?", "Only by analogy: it builds a representation in which one concept (progress) lies along a known curve by design, instead of finding such a curve afterwards, as the manifold papers do."]
  ],
  gaps: "the loss formula, how prototypes are placed, the latent dimension, the datasets, and all scores."
},

"155305": {
  plain: "A theory paper about a question behind your whole field: when does a trained network store the true factors of the data linearly, and when one factor per neuron? The setting is supervised learning on data made from hidden latent variables. The answer depends on the width of the representation. Wide enough: the optimal encoder is linear in the latents. Too narrow: it bends them. With extra constraints you get single latents back.",
  beats: [
    "The mesh is a square grid drawn in the true latent variables z₁ and z₂, the factors that generated the data. It is shown where the trained encoder puts each grid point. Here the representation has fewer dimensions than there are latents. The mesh comes out bent: the code is a nonlinear function of the latents, and no linear probe reads z₁ cleanly.",
    "Now the representation has at least as many dimensions as latents. The mesh becomes straight: a rotated and stretched copy of the grid. This is a linear encoder. Each latent is a direction, as the linear representation hypothesis says. But the grid is not aligned with the axes, so each neuron still mixes z₁ and z₂.",
    "A further constraint is added and the mesh snaps onto the axes: z₁ along one unit, z₂ along another. One latent per unit, a monosemantic code. The paper proves two routes to this: non-negative activations with an energy cost, or sparse latents followed by sparse dictionary learning.",
    "Inside the frame: proofs, synthetic checks, and tests on activations from vision models, LLMs and monkey visual cortex. Outside: networks that break the assumptions. Real training does not have to reach the optimal encoder the proofs talk about."
  ],
  parts: [
    ["TRUE LATENT GRID, AS THE ENCODER MAPS IT · TOY PICTURE", "Take a regular grid of latent values, generate data from each point, run the encoder, plot the outputs. Straight lines mean linear. Drawn for two latents.", 0],
    ["z₁", "z₁ and z₂ are ground-truth latent variables of the data-generating process. In the paper either labels cause latents (\"generative\") or latents cause labels (\"discriminative\").", 0],
    ["TOO FEW DIMENSIONS", "The representation layer is narrower than the number of latents: an undercomplete bottleneck. Identifiability generically fails here.", 0],
    ["DIMENSIONS ≥ LATENTS", "Enough width. The paper proves the optimal encoder is then a linear map of the latents. Linear mixtures, not yet single latents.", 1],
    ["+ NON-NEGATIVE OR SPARSE", "Two extra conditions, one per setting. Non-negative activations plus energy efficiency (generative). Sparse latents plus a compressed-sensing condition (discriminative).", 2],
    ["one latent per unit", "Axis-aligned code. In the first case the unit is a neuron, a \"grandmother cell\". In the sparse case it is a unit of a sparse dictionary fitted on the activations.", 2]
  ],
  asks: [
    ["What does this say about SAEs?", "It gives a condition under which sparse dictionary learning on activations provably recovers the true latents even when there are more latents than dimensions: the latents are sparse and the mixing matrix has the Null Space Property."],
    ["What is the Null Space Property?", "A condition from compressed sensing on a wide matrix. It says no sparse vector is hidden in the matrix's null space, so a sparse signal can be recovered exactly from fewer measurements than it has entries."],
    ["Is \"too few dimensions means nonlinear\" not the opposite of superposition?", "Both are in the paper. In general a narrow layer bends the latents. Under sparsity it can instead keep them as a linear compressed code, which is superposition. Sparsity decides which case you are in."]
  ],
  gaps: "the exact assumptions of each theorem, which LLMs and vision models were used, and what was measured on them."
},

"155364": {
  plain: "Not about LLMs. A neural additive model (NAM) is an interpretable model for tables: the prediction is a sum of one small network per input variable, so you can plot each variable's effect as a curve. Its weakness: no interactions between variables. This paper puts one learned linear layer in front, so each curve sees a mix of the inputs, and proves that this is enough to approximate any function.",
  beats: [
    "Left, the box holds the inputs x₁ and x₂. The two mint bars are the two parts of a neural additive model: f₁ gets only x₁, f₂ gets only x₂. Their outputs are added. The target on the right is the product x₁·x₂. The red cross says it cannot be done: a sum of a function of x₁ and a function of x₂ has no term where the two meet.",
    "The gold ball is new: T, a learned matrix applied to the inputs first. Each row of T makes one mix of the inputs. Now f₁ gets x₁+x₂ and f₂ gets x₁−x₂. The rest is the same: one curve per projected input, outputs added. This is the projected NAM.",
    "The cross turns into a check mark. With squares as the curves, ¼(x₁+x₂)² − ¼(x₁−x₂)² equals x₁·x₂ exactly. The formula below is the general result: the error shrinks as you add projections. M is the number of projections, N the number of inputs, s how smooth the target function is.",
    "Inside the frame: three test problems, where PNAMs match or beat MLPs. Outside: large tabular or language tasks. One more limit is in the picture: a curve over x₁+x₂ is harder to read than a curve over x₁ alone."
  ],
  parts: [
    ["NEURAL ADDITIVE MODEL", "y = f₁(x₁) + f₂(x₂) + ..., each f a small network of one variable. Interpretable because you can plot every f.", 0],
    ["x₁ , x₂", "The input variables of a tabular problem, for example two measured quantities.", 0],
    ["f₁(x₁) + f₂(x₂) HAS NO CROSS TERM", "Differentiate first by x₁, then by x₂: you get zero for any additive model. For the product x₁·x₂ you get one. So no choice of f₁ and f₂ can fit it.", 0],
    ["T · LEARNED PROJECTION", "A linear layer in front. Each output is a weighted sum of all inputs. Trained together with the curves. The film's choice x₁+x₂ and x₁−x₂ is the textbook example.", 1],
    ["PROJECTED NAM", "PNAM: y is a sum of f_j applied to the j-th projection. Statisticians call such terms ridge functions; the idea is close to projection pursuit regression.", 1],
    ["O(M^(−s/(N−1)))", "How fast the approximation error falls with the number of projections M. Smoother targets (large s) are easier, more inputs (large N) are harder. Known to be the best possible rate for ridge functions.", 2]
  ],
  asks: [
    ["Is a projected NAM still interpretable?", "Less than a NAM. The authors add sparsity penalties on T, so that each projection uses few inputs and inputs can be ranked. Then they fit symbolic formulas to the learned curves. The result is a compact expression."],
    ["How is this different from a one-hidden-layer MLP?", "An MLP with one hidden layer is also a sum of ridge functions, but each uses the same fixed activation. Here each projection gets its own learned curve, so far fewer projections are needed, and each curve can be plotted."],
    ["What were the experiments?", "Predicting invariants of knots (a maths dataset), MNIST digits, and a fracture mechanics simulation. The symbolic models have orders of magnitude fewer parameters than the MLPs, the abstract says."]
  ],
  gaps: "the minimum number of projections for polynomials, the regularisers, and accuracy numbers on the three tasks."
}

});

RUSH.context({

"148219": {
  plain: "A weight matrix with a regular pattern can be described by a short program; random noise cannot. The length of the shortest program is the Kolmogorov complexity. It cannot be computed exactly, only estimated, and the existing 2D estimator works on black-and-white grids only. This paper extends the estimator to grids with several levels, applies it to network weights during training, and finds that the estimate falls as the network learns.",
  beats: [
    "Left: a weight matrix, each cell one weight, rounded to one of four levels of brightness. A toy example. The existing estimator (BDM) needs every cell to be 0 or 1. So the matrix must first be binarised: the pink grid on the right. Four levels become two, and structure in the weights is thrown away before anything is measured.",
    "The gold frames cut the four-level matrix into small blocks. The new method, QuBD, gives each block a complexity score directly, without binarising it. The block scores are combined into one number for the whole matrix. This is repeated on the weights saved at many training steps.",
    "On the left the matrix has changed during training: the blocks now look regular. The plot on the right: left to right is training step. The mint curve is the estimated complexity of the weights; it falls. The violet curve is test accuracy; it rises. So simpler weights go together with better generalisation. Schematic curves.",
    "Inside the frame: weights of deep networks followed through training. Outside: how close the estimate is to the true Kolmogorov complexity. Nobody can check that, because the true value is uncomputable."
  ],
  parts: [
    ["WEIGHT MATRIX · 4 LEVELS · TOY EXAMPLE", "The weights of one layer, quantised: each real number is replaced by the nearest of k levels (here k = 4). Which networks and layers is not in the abstract.", 0],
    ["BINARIZED: DETAIL LOST", "What the older block decomposition method (BDM) requires: only two levels. Two different four-level patterns can become the same binary pattern.", 0],
    ["QuBD SCORES EACH k-ARY BLOCK", "Quantized block decomposition. Each small block gets a complexity value from simulations of many small Turing machines: blocks that many random programs output count as simple.", 1],
    ["complexity", "The QuBD estimate for the weights at one checkpoint. Low means the weights have regular structure, high means they look random.", 2],
    ["test acc.", "Accuracy on held-out data at the same checkpoint. The abstract says complexity correlates with generalisation, with no numbers.", 2],
    ["NORMALIZED VALUE", "Both curves are rescaled to share one axis. The plot shows the direction of the two trends only.", 2]
  ],
  asks: [
    ["How is this different from just zipping the weights?", "Same goal, different estimator. Compressors like gzip find repeated strings. This method estimates how likely a block is as the output of a random program, which can also see structure that is not repetition. Whether it matters here is not shown."],
    ["Why would learning lower the complexity?", "A random initialisation has no structure. Training writes regularities of the data into the weights, and regular weights have a shorter description. It fits the old idea that models with a short description generalise better."],
    ["What can I do with the number?", "The abstract names two uses: watch it during training as a signal of generalisation, and use it to guide compression, for example to choose what can be pruned or quantised."]
  ],
  gaps: "which networks and tasks, the block size and k, how blocks are combined, and how strong the correlation is."
},

"150687": {
  plain: "Theory of self-supervised learning (SSL) on images, not LLMs. In SSL a network sees two altered copies of an image and must give them similar embeddings; there are no labels. Such models often grab a shortcut, for example a watermark, instead of the object. For linear networks this paper explains the order in which features are learned: it follows the eigenvalues of one matrix, and those depend on size and brightness, not on meaning.",
  beats: [
    "The grid is one training image, a toy. The soft blob in the middle is the object, the thing you would like the model to learn. The bright square in the corner is a patch pasted onto every image, like a watermark or a backdoor trigger. Both are features the model could use to match two views of the same image.",
    "Two pillars. For a linear network, theory says each feature corresponds to one eigenvalue of the cross-correlation matrix between the two views. The gold pillar is the eigenvalue of the patch, the violet one of the object. The patch has the larger one. The line below says what sets the height: how much of the image the feature covers (extent) and how intense it is (amplitude).",
    "The plot shows the SSL loss over training time. It falls in steps. Each step is one feature being learned; each flat part is the network sitting near a saddle point. The first drop is marked \"patch\", the second \"object\". The feature with the larger eigenvalue is learned first, so the shortcut gets a head start. Schematic.",
    "Inside the frame: mathematics for linear networks. Outside: deep nonlinear encoders, the models people really train. The abstract reports no experiments on them."
  ],
  parts: [
    ["TOY IMAGE: OBJECT + CORNER PATCH", "A made-up image with two features: a large soft object and a small bright patch. The patch stands for a shortcut or a backdoor trigger.", 0],
    ["EIGENVALUE · SCHEMATIC", "An eigenvalue of the cross-correlation matrix: the matrix of correlations between the features of view 1 and view 2, over the dataset. One eigenvalue per learnable feature.", 1],
    ["PATCH", "The shortcut feature. Its eigenvalue is large here because the patch is very bright (high amplitude), although it is small.", 1],
    ["OBJECT", "The semantic feature. The paper links its eigenvalue to the object-to-image ratio: how much of the image the object covers.", 1],
    ["SET BY EXTENT AND AMPLITUDE", "The paper's two biases. Extent bias: features that fill more dimensions come first. Amplitude bias: features with stronger intensity come first.", 1],
    ["SSL LOSS", "The self-supervised training loss. In linear networks it is known to drop in stages, one eigen-direction at a time.", 2]
  ],
  asks: [
    ["What is saddle-to-saddle dynamics?", "Training does not slide down smoothly. The weights stay near a saddle point, where the gradient is almost zero, then escape along one direction and settle near the next saddle. Each escape learns one feature. Large eigenvalues escape sooner."],
    ["Why does this explain shortcuts?", "Nothing in the eigenvalue asks whether a feature is useful later. A bright watermark can have a larger eigenvalue than the object. Then the model learns it first and may stop there if it already solves the SSL task."],
    ["How does this relate to my work?", "It is a clean case of \"which feature forms first in training, and why\". The loss plateaus are the same staircase seen before induction heads form or before grokking. The link to LLMs is by analogy only."]
  ],
  gaps: "which SSL loss is analysed, the exact formulas for the two biases, and whether any experiment was run."
},

"151437": {
  plain: "A network can fit training labels that are wrong. This is memorisation. The paper asks what memorisation looks like in the geometry of the representations. Vision classifiers are trained twice, with clean and with partly wrong labels, and at each epoch the point cloud of penultimate-layer activations is analysed with persistent homology, a tool that counts clusters and loops. With wrong labels the cloud keeps more loops.",
  beats: [
    "Two point clouds. Each dot is the penultimate-layer activation of one training example. Left: the network trained on correct labels. Right: the same architecture trained on data where some labels were changed to a wrong class. Early in training both clouds look alike. The ring shape is schematic.",
    "A gold ring is drawn through each cloud with the tag \"1 loop\". This is what persistent homology reports: the points surround an empty hole. The count of such loops is called H1. It is computed for both runs at every stage of training.",
    "Later in training. Left, the clean run: the cloud has pulled apart into three tight clusters, one per class, and the loop is gone. Right, the noisy run: the loop is still there. To place a mislabelled point with its wrong class, the network must bend the cloud, and bends keep holes open. The number on the right: from this signal the share of wrong labels can be estimated.",
    "Inside the frame: 8 datasets and 8 architectures. Outside: using the noise estimate with no calibration. Each training setup needs a clean run and runs with known noise first. The caption adds an honest point: plain activation variance is a stronger signal on average."
  ],
  parts: [
    ["PENULTIMATE LAYER · SCHEMATIC SHAPES", "The activation vector before the final classifier layer, one per training example. The real clouds are high-dimensional and not rings.", 0],
    ["CLEAN LABELS", "A training run on the dataset as it is.", 0],
    ["SOME LABELS WRONG", "A run where a share of the training labels was replaced: at random, by class-dependent rules, or with real human errors (CIFAR-10N).", 0],
    ["1 loop", "An H1 feature of persistent homology. Connect points that are closer than a radius, grow the radius, and record the cycles that appear and how long they last before they fill in.", 1],
    ["R² ≥ 0.94", "How well the topological measure predicts the noise rate of a run, per pipeline, in six tested configurations. Needs calibration with known noise rates.", 2],
    ["NOISE LEVEL PREDICTED 6 CONFIGURATIONS, AFTER CALIBRATION", "The measure gives the share of wrong labels in the whole dataset. It does not say which single examples are wrong.", 2]
  ],
  asks: [
    ["Why loops and not clusters?", "Clusters are H0, loops are H1. The paper finds the difference between clean and noisy runs in H1. Counting clusters does not separate them. Their picture: memorising a wrong label folds the representation instead of splitting it."],
    ["What is the early crossover?", "In clean runs the loop signal fades over training. In noisy runs it fades more slowly. So the two curves cross early, before validation loss shows that memorisation has started. The rule also held on a held-out ResNet-34 case, in all 9 runs."],
    ["Does this apply to LLMs?", "Not tested. The data is image classification, plus small modular-arithmetic models where the same measure falls during grokking in 10 of 12 runs. That is the closest link to your field."]
  ],
  gaps: "the exact topological statistic, how many points are sampled, the noise rates used, and the cost of the computation."
},

"151589": {
  plain: "A theory paper about how deep networks build features, with small MLPs and CNNs, not LLMs. In real training all layers change at once and affect each other, which makes the maths very hard. The authors define a simplified version of training where the layers can be solved one after another. Each layer then does one explicit linear-algebra step: keep the directions of its input that correlate most with the label.",
  beats: [
    "The glass slabs are the layers of a deep network, x₁ to x₄ are inputs. Light runs up (forward pass), then violet light fills all columns: gradient descent changes every layer in the same step. What layer 2 learns depends on what layer 1 is doing at that moment, and the other way round. That coupling is why feature learning is hard to analyse.",
    "The slabs light up one at a time, bottom to top, and each gets a tag: spectral step 1, 2, 3, 4. In the simplified model, layer 1 is solved first from the data. Then it is frozen and layer 2 is solved from layer 1's output, and so on. \"Spectral\" means each solution is a set of top eigenvectors of a matrix built from the current representation and the labels.",
    "Two checks. Middle: one filter that the procedure produced for a convolutional layer, drawn as a small image; it has structure and is not noise. Right: the mint arrow is a feature direction predicted by Neural LoFi, the violet arrow a direction found by real gradient descent early in training. The violet arrow turns until it lies next to the mint one. The directions match.",
    "Inside the frame: fully connected and convolutional networks. Outside: transformers and features that appear late in training. Note the caption: the method beats random features. The abstract does not claim it matches full training."
  ],
  parts: [
    ["DEEP NETWORK", "A feed-forward network with several layers, trained with labels. The theory is about such networks in a special limit; architecture details are not in the abstract.", 0],
    ["ALL LAYERS UPDATE TOGETHER", "Ordinary gradient descent. The update of one layer depends on the current state of all others.", 0],
    ["spectral step", "Steps 1 to 4, one per layer. Given the representation so far, pick the directions with the largest low-degree correlation to the label. An eigenvector computation, no gradient descent.", 1],
    ["A RECOVERED FILTER · SCHEMATIC", "One learned direction of a layer, shown in input space. The ring pattern is invented; the abstract says only that the filters are meaningful and structured.", 2],
    ["Neural LoFi", "Neural Low-Degree Filtering, the paper's surrogate for training. \"Low-degree\" means correlations that a low-degree polynomial of the features can detect.", 2],
    ["early GD", "Feature directions in a network trained by normal gradient descent, taken early in training.", 2],
    ["DIRECTIONS ALIGN", "The predicted and the trained directions point the same way. Reported in words, no alignment score in the abstract.", 2]
  ],
  asks: [
    ["What is the \"lazy regime\" this goes beyond?", "In the lazy or NTK regime a very wide network learns without changing its hidden features; only the last layer matters. That is easy to analyse and misses feature learning. This paper keeps feature learning and still gets explicit formulas."],
    ["How does depth help in this picture?", "Layer 1 can only find features with a simple correlation to the label. Its output is a new representation. In it, features that were too complex before now have a simple correlation, so layer 2 can find them. Depth builds new features from old ones."],
    ["What do I do with this?", "It gives a prediction of which directions a layer learns first, from data statistics alone. The try-it card tests this on MNIST. For transformers it is untested."]
  ],
  gaps: "the definition of the limit, the matrix whose eigenvectors are taken, the datasets, and all numbers."
},

"152152": {
  plain: "Some training points are learned as part of a pattern, others are memorised one by one. This paper gives every training point a geometric score that separates the two. The score is computed at the logit layer of a classifier. It asks: how well do the other points of my class represent me, compared with how well the whole dataset represents me? The tool behind it comes from a branch of maths called metric magnitude.",
  beats: [
    "Each dot is one training example, placed by its logit vector, the output of the network before softmax. Two classes form two clouds. A toy picture. The mint ball is a normal class A point, inside the A cloud. The pink ball is also labelled A but sits in the B cloud: an odd or mislabelled example that the network had to fit separately.",
    "A dashed line runs from the pink point to its own class, far away. On the right is the score. Numerator: the magnitude potential of the point with respect to its own class, a number for how well that set of points represents it. Denominator: the same with respect to all training data. For the pink point the numerator is weak, because its own class is far.",
    "Three uses appear on the right. First: the ratio per point correlates with Feldman memorisation scores. Second and third: averaged over all points, it reacts when decision boundaries move, and marks the moment of grokking. In the cloud a gold plane, the decision boundary, appears and the two classes pull apart into tight clusters.",
    "Inside the frame: scores at the logit layer, and grokking on modular arithmetic. Outside: hidden layers, and the size of the correlation. The abstract gives no values."
  ],
  parts: [
    ["LOGIT SPACE · TOY PICTURE", "The space of output vectors before softmax, one coordinate per class. The paper computes everything here, not in hidden layers.", 0],
    ["class A", "The training points with label A, as a set of points in logit space. Class B likewise.", 0],
    ["also labelled A", "A training example whose logits lie among another class. Typical for atypical or mislabelled examples.", 0],
    ["potential w.r.t. own class", "Magnitude potential of the point relative to the set of its class. Magnitude is a way to count the effective number of points in a set at a given scale; the potential is its per-point version.", 1],
    ["potential w.r.t. all data", "The same quantity relative to the full training set. Dividing by it makes scores comparable between points.", 1],
    ["↔ FELDMAN MEMORIZATION SCORES", "Feldman's score: train many models with and without one example and see how much its own prediction depends on it being in the training set. Expensive. The ratio correlates with it.", 2],
    ["→ GROKKING INDICATOR", "The ratio aggregated over points changes when a modular-arithmetic model moves from memorising to generalising.", 2]
  ],
  asks: [
    ["Is this not just distance to the class centre?", "Close in spirit. Magnitude potential looks at the whole set of points and how they are spread, not only the mean. A kernel-density ratio would be the simple cousin; that comparison is mine. The paper's claim is that this version works across the three uses."],
    ["How does it relate to neural collapse?", "Neural collapse is when, late in training, all points of a class fall onto one point. Both measures look at within-class against between-class geometry. The ratio still carries information when collapse is deliberately suppressed."],
    ["Why would I use it?", "Feldman scores need hundreds of training runs. This ratio needs one trained model and its logits. So it is a cheap proxy for which training examples are memorised."]
  ],
  gaps: "the formula of the magnitude potential, the sign and size of the correlation, and which models and datasets."
},

"152289": {
  plain: "Theory for recurrent networks from computational neuroscience, not LLMs. In a low-rank RNN the weight matrix is a sum of a few outer products, like a LoRA update without a base matrix. What such a network does is fixed by a handful of numbers called overlaps. This paper writes down how gradient descent changes those numbers. It finds overlaps that have no effect on the output but do change how the network learns next.",
  beats: [
    "Two recurrent networks, A and B, drawn as dots (units) and lines (connections). Activity pulses through both. The mint text says what matters: on the task they produce the same output and the same loss. Their wiring is not the same. From behaviour alone you cannot tell them apart.",
    "The theory describes each network by its overlaps. Mint, \"loss-visible\": the overlaps that fix activity, output and loss. They are equal in A and B. Gold: the loss-invisible overlaps. They do not enter the output at all, and here they differ between A and B. The film marks them as dots in the network; in the maths each overlap is one number, not a neuron.",
    "Both networks are now trained on a new task. The plot: left to right is training steps, up is loss. Both start at the same loss. Curve A drops fast, curve B more slowly. The invisible overlaps enter the gradient, so two networks that were equal in function learn differently. Learning acts as a probe for hidden structure. Schematic curves.",
    "Inside the frame: equations that are exact for linear RNNs and hold for nonlinear ones when the network is very large with Gaussian statistics. Outside: experiments on animals, where the predictions are meant to be tested, and full-rank networks."
  ],
  parts: [
    ["NETWORK A", "A low-rank RNN: W is a sum of a few terms m nᵀ, where m and n are vectors with one entry per unit. NETWORK B is a second one with other vectors.", 0],
    ["SAME OUTPUT · SAME LOSS", "The two networks are functionally equivalent on the current task: same activity in the relevant subspace, same readout.", 0],
    ["loss-visible", "Overlaps (inner products between the connectivity, input and readout vectors) that fully determine activity, output and loss.", 1],
    ["GOLD = LOSS-INVISIBLE OVERLAPS · THEY DIFFER", "Other inner products between the same vectors. They cancel out of the output but appear in the equations for the gradient.", 1],
    ["TRAINING STEPS ON A NEW TASK", "Gradient descent on a different task, started from A and from B. The paper derives this as a small system of differential equations for the overlaps.", 2],
    ["SAME START, DIFFERENT PATH", "Equal loss at step zero, different loss curves after. The only cause is the difference in loss-invisible overlaps.", 2]
  ],
  asks: [
    ["What is an overlap, concretely?", "Take two of the vectors that define the network, for example a connectivity vector m and the readout vector w. Their inner product, divided by the number of units, is an overlap. A rank-2 network has a few dozen of them at most, however many units it has."],
    ["What is the second result, about memory?", "Loss-invisible overlaps can keep a trace of how the network was trained before. Two networks that reach the same function by different training paths can carry different invisible overlaps. The paper gives conditions for when this happens."],
    ["Is there a link to LLMs?", "By analogy, and the analogy is mine: two fine-tunes or LoRAs with the same behaviour can differ in weights in ways no evaluation sees, and that can show up only when you train them further. The paper itself is about small RNNs and brains."]
  ],
  gaps: "the tasks, the rank, the form of the equations, and which biological experiments are proposed."
}

});

RUSH.context({

"152900": {
  plain: "A theory paper about how features form in deep networks during training; no specific LLM. Gradient descent changes weights, but what you care about is how the features change. The authors derive one identity that translates a weight update into a feature update. From it they define a score for each layer: how close its features are to a linear function of the target. Their finding: layers move toward that linear form in sequence.",
  beats: [
    "Four panels, one per layer of a network. In each panel a dot is one training example: left to right is its target value, up is the value of that layer's feature. At the start of training the dots are scattered in every layer. Knowing the feature tells you little about the target. Schematic.",
    "Between the panels small gold grids appear, labelled WᵀW. W is the weight matrix that connects one layer to the next, and WᵀW is its Gram matrix: the inner products between the columns of W. The paper's identity says this matrix is what decides how the features of the layer move when gradient descent updates the weights.",
    "After training. The dots in each panel move toward a diagonal line, and the deeper the layer the closer they lie to it. In layer 4 they sit on the line: the feature is a linear function of the target. The mint bars below are the score, target linearity, from low in layer 1 to full in layer 4. Each layer straightens the representation a bit more.",
    "Inside the frame: an analysis of deep networks in training. Outside: which architectures were used is not in the abstract. The links to neural collapse and to latent interpolation are offered as interpretations."
  ],
  parts: [
    ["EACH LAYER'S FEATURES (UP) AGAINST THE TARGET (RIGHT)", "A schematic scatter plot per layer: target on the horizontal axis, a feature of that layer on the vertical axis. Real features are vectors; one dimension is drawn.", 0],
    ["LAYER", "LAYER 1 to LAYER 4: the hidden representation after each layer of the network, for the training inputs.", 0],
    ["WᵀW", "The weight Gram matrix of a layer. Square, symmetric, built from the weights only. In the paper's Feature Learning Equation it is the term that carries a weight update over into a feature change.", 1],
    ["TARGET LINEARITY", "The paper's measure of linear alignment between a layer's features and the targets. Think of the R² of a linear probe from features to target; the exact formula is not in the abstract.", 2]
  ],
  asks: [
    ["What is the \"virtual covariance\"?", "Gradient descent only changes weights. The identity lets you describe the same step as if the features themselves had moved. The covariance of that imagined feature motion is the virtual covariance. It tells in which directions representations evolve."],
    ["How does this explain neural collapse?", "In neural collapse the last-layer features of each class fall onto one point per class. That is the end state of becoming linear in the target: the feature is then a function of the label and nothing else. This is the paper's interpretation, not a new proof."],
    ["How does this relate to probing?", "It is a reason why linear probes work better in later layers: training pushes each layer toward a representation from which the target is linearly readable, and the push arrives layer after layer."]
  ],
  gaps: "the Feature Learning Equation itself, the formula for target linearity, the networks and data, and all numbers."
},

"153128": {
  plain: "A network trained on data with some wrong labels learns two things: the real task, and the wrong labels by heart. Are these stored in different parts of weight space? This paper uses the Fisher information matrix, which says along which weight directions the model's output is most sensitive. Keeping only the part of the weights along the top Fisher directions separates task performance from memorised noise. Tested mainly on vision models.",
  beats: [
    "The glass slabs are the layers of a vision model. Here the three columns are three training images, not tokens: two with a correct label (clean), one with a wrong label (noisy). Light runs up all three. The model fits all of them, and the pink pill says the wrong label has been memorised.",
    "Right: a picture of weight space. The violet arrow is the trained weight vector. The gold line shows the top Fisher directions: the few directions along which a small change of weights changes the output most. The mint arrow is the projection of the weights onto them; this part is kept. The pink dashed piece is the rest; it is dropped.",
    "The model with projected weights is run again. The two clean columns still light up to the top: task accuracy is kept. The noisy column stops at a pink cross: the memorised label is no longer reproduced. The tag \"split\" marks the layer where clean and noisy examples come apart. Which layer that is in the paper is not in the abstract, so the position is schematic.",
    "Inside the frame: CIFAR-10 with label noise added by the authors, small transformers doing in-context learning, and a linear model solved by hand. Outside: label noise as it occurs in real data, and large language models."
  ],
  parts: [
    ["VISION MODEL · CIFAR-10 · SOME LABELS WRONG", "An image classifier trained on CIFAR-10 where a controlled share of labels was replaced. Such labels have no pattern, so they can only be memorised.", 0],
    ["clean", "A training image with its correct label. The noisy column is one whose label was changed.", 0],
    ["noise memorized", "The trained model outputs the wrong label for the noisy training image. It reproduces the corruption.", 0],
    ["top Fisher directions", "The leading eigenvectors of the Fisher information matrix: the average outer product of the gradients of the log-likelihood. They span the weight directions the predictions depend on most.", 1],
    ["kept", "The component of the weight vector inside that subspace. The rest is labelled \"dropped\" and removed.", 1],
    ["task accuracy kept", "Accuracy on correctly labelled data after the projection. The abstract says the projection decouples it from memorisation of the noisy samples.", 2],
    ["LAYER POSITION SCHEMATIC", "The paper identifies the layer where the decoupling emerges. The abstract does not say which, so the film's layer is a placeholder.", 2]
  ],
  asks: [
    ["Why would Fisher directions separate the two?", "A rule that holds for many examples moves the output for many examples, so it gets large Fisher eigenvalues. A memorised single example affects few inputs and gets small ones. Cutting the small ones removes mostly memorisation. This is the usual argument; the paper tests it."],
    ["How is this like things I know?", "It is an ablation in weight space instead of activation space: remove a subspace, see which behaviour goes. Compare with ablating a direction in the residual stream. Here the direction is chosen by curvature, not by a probe."],
    ["Does it hold for transformers?", "For small ones trained on in-context learning, yes, the abstract says the same phenomena are present. Not tested on pretrained LLMs."]
  ],
  gaps: "how many Fisher directions are kept, which layer, the noise rate. That the kept part holds the task and the dropped part the noise is the film's reading of \"decouples\"."
},

"153250": {
  plain: "Not about LLMs. A latent graph model gives every node of a network (a person, a protein) an embedding vector, and predicts links from how the vectors relate. You must choose the embedding dimension before training, and it is a poor measure of what the model uses. This paper measures used capacity from the eigenvalues of the learned kernel instead, and gives a training knob to set it to any value you ask for.",
  beats: [
    "Eight pillars: the eigenvalues λ₁ to λ₈ of the model's learned kernel, scaled so they sum to one. A toy spectrum. The model has rank 8: eight dimensions are available. But two pillars hold almost all the weight and the rest are near zero. So the model behaves like a two- or three-dimensional one.",
    "The mint bracket and the large number turn this into a measurement: the Shannon effective rank. Treat the eight normalised eigenvalues as a probability distribution, compute its entropy, take the exponential. For this toy spectrum it comes out at about 3, although the nominal rank is 8.",
    "The gold slider is one scalar in the training objective. As it moves, the pillars even out and the effective rank climbs to between 6 and 7. So capacity is now something you set and read on the fitted model. To reach a chosen value, the method searches for the right slider position by bisection.",
    "Inside the frame: four types of real networks. Outside: models that are not latent graph models. On link prediction the method is competitive with strong baselines, not better. The abstract gives no numbers."
  ],
  parts: [
    ["KERNEL EIGENVALUES, NORMALIZED · TOY SPECTRUM", "The model defines a positive semidefinite kernel matrix (similarities between nodes). Its eigenvalues are divided by their sum, so spectra of different fits can be compared.", 0],
    ["NOMINAL RANK 8", "The embedding dimension chosen before training: the maximum number of non-zero eigenvalues. The \"rank cap\".", 0],
    ["λ", "λ₁ to λ₈: one eigenvalue each, largest first. A large one means the model spreads much of its similarity structure along that direction.", 0],
    ["SHANNON EFFECTIVE RANK OF THIS TOY SPECTRUM", "exp of the entropy of the normalised eigenvalues. Equal eigenvalues give the full rank; one dominant eigenvalue gives 1. The paper calls it the realized dimension.", 1],
    ["ONE SCALAR SETS IT", "A single training-time parameter that shapes the spectrum. The paper proves the effective rank changes smoothly and monotonically with it, which is why bisection works.", 2]
  ],
  asks: [
    ["Why is the embedding dimension a bad measure?", "The embeddings are only defined up to rotation and rescaling, and training can leave dimensions nearly unused. Two models with rank 8 and rank 64 can use the same few directions. The spectrum shows what is used."],
    ["Is this the participation ratio I know?", "The same family. Participation ratio and Shannon effective rank both turn a spectrum into \"how many directions matter\". You could compute either on residual stream activations. The new part here is controlling it during training."],
    ["What is a \"spectral prefix\"?", "Keep only the top k eigen-directions of one fitted model. That gives a smaller model that is aligned with the full one, without retraining. So one fit gives a whole series of lower-capacity views."]
  ],
  gaps: "the model family and loss, what the scalar is, the datasets by name, and all link-prediction numbers."
},

"153791": {
  plain: "Grokking and double descent are two cases where test performance behaves strangely while training loss looks normal. This paper splits any classifier in two parts and watches them separately: the encoder that makes features, and the final linear readout. Both learn all the time, at different speeds. In grokking the features get better gradually; the test jump comes when the readout stops being fitted to the training set only.",
  beats: [
    "A plot of accuracy over training steps, schematic. Violet is accuracy on the training set: it reaches the top almost at once. Pink is accuracy on test data: it stays at the bottom for a long time and then jumps. That delayed jump is grokking.",
    "The glass slabs on the left are the network. The lower four layers, marked mint, are the encoder: they turn the input into a feature vector. The top layer, marked pink, is the readout: the final linear classifier on those features. The paper measures each part alone. For the encoder it trains a new linear probe on its features at each checkpoint.",
    "A third curve appears in mint: test accuracy of the fresh probe on the encoder features. It rises steadily from the start. So the features were getting better all along, long before the gold line where grokking happens. The pink test curve stayed low because the model's own readout was fitted to the training examples and did not use the features in a way that transfers.",
    "Inside the frame: grokking and epoch-wise double descent on several tasks and architectures. Outside: LLM-scale training. The caption notes one more result: a known MNIST grokking case turned out to be an artifact of an unusual training recipe."
  ],
  parts: [
    ["train", "Accuracy of the full network on the data it is trained on.", 0],
    ["test", "Accuracy of the full network, with its own readout, on held-out data. The curve that jumps late.", 0],
    ["encoder", "All layers up to the penultimate one. Its output is the representation. Its quality is measured with linear probes, representational geometry and the neural tangent kernel.", 1],
    ["readout", "The last linear layer that maps features to class scores. The paper calls its state before grokking train-biased: fitted to the training points, poor on test points.", 1],
    ["probe on features", "A new linear classifier trained on the frozen encoder output at each checkpoint, scored on test data. It shows what the features could support with a good readout.", 2],
    ["grokking", "The step where the network's own test accuracy jumps. In this picture the features were already good; the readout catches up.", 2],
    ["REPRESENTATION: GRADUAL · READOUT: LATE", "The paper's two speeds. Their changing ratio over training produces the odd test curves.", 2]
  ],
  asks: [
    ["What account does this contradict?", "The lazy-to-rich story: first the network memorises with fixed random features (lazy), then suddenly starts feature learning (rich). The probe curve shows feature learning is gradual and present from the start."],
    ["How does it tell real from spurious generalisation?", "If a delayed jump comes with features that got worse first and a misaligned readout, it is a side effect of the training recipe. The paper shows this for one MNIST grokking example and one double descent example."],
    ["What can I use from this?", "A cheap diagnostic. At each checkpoint fit a fresh probe on the penultimate layer. If the probe is far ahead of the model's own test accuracy, the bottleneck is the readout, not the representation."]
  ],
  gaps: "the tasks and architectures, how the NTK and geometry tools are used, and all numbers."
},

"155112": {
  plain: "Training tricks such as dropout or early stopping act as if a hidden penalty had been added to the loss. This is called implicit regularization. For simple cases the penalty can be derived by hand; for real setups it cannot. This paper estimates it from data: record the weight updates the network really makes, compare them with the plain loss gradient, and fit a penalty function whose gradient explains the difference.",
  beats: [
    "A map of weight space, as a toy picture: the rings are contour lines of the loss, with the loss minimum in the middle. The white dot is where the weights are now. The violet arrow is the direction of steepest descent, −∇loss. The gold arrow is the step that training really takes. They do not match. Something besides the loss is steering.",
    "A mint arrow joins the tips of the two arrows: the gap between expected and observed step. The method fits a function R of the weights so that its negative gradient, −∇R, equals that gap, over many recorded steps. Here the fitted arrow points from the weights toward w = 0. A pull toward zero is what an ℓ2 penalty (weight decay) does.",
    "Four checks. Networks trained with an explicit ℓ1 or ℓ2 penalty: the method recovers that penalty. Early stopping: theory says it acts like a quadratic weight penalty, and the method finds this. Dropout in deep networks, where no exact formula is known: the estimated penalty has an ℓ2-like part.",
    "Inside the frame: the four cases. Outside: the noise from minibatches and optimisers such as Adam, which rescale each step. Also, the abstract gives no measure of how accurate the recovered penalties are."
  ],
  parts: [
    ["WEIGHT SPACE · TOY PICTURE", "Two of the network's weights as axes. Real weight space has millions of dimensions; the logic is the same.", 0],
    ["−∇loss", "The negative gradient of the training loss at the current weights: the step plain gradient descent would take.", 0],
    ["observed step", "The change of the weights that the real training procedure produced, recorded from the run.", 0],
    ["−∇R", "The negative gradient of the fitted penalty R. \"Gradient matching\" means: choose R so that −∇loss − ∇R reproduces the observed steps.", 1],
    ["PULLS TOWARD w = 0: AN ℓ2-LIKE PENALTY", "ℓ2 is the sum of squared weights; its gradient points away from zero, so descending it shrinks weights in proportion. ℓ1, the sum of absolute values, pushes with constant force and gives sparse weights.", 1],
    ["early stopping", "Stopping gradient descent before convergence keeps the weights near their small initial values. For linear models this is known to equal a quadratic penalty.", 2],
    ["dropout", "Randomly zeroing units during training. The result here: in deep networks it has an implicit ℓ2 effect.", 2]
  ],
  asks: [
    ["How is R parametrised?", "The abstract does not say. The try-it card shows the simplest version: regress the gap on w and on sign(w). A coefficient on w means ℓ2, a coefficient on sign(w) means ℓ1."],
    ["How is this interpretability?", "It interprets the training procedure, not the trained model. The output is a readable statement such as \"your dropout rate acts like this much weight decay\"."],
    ["Why would I care for LLM work?", "Implicit biases decide which of many equally good solutions training picks, and so which features and circuits form. A tool that measures the bias of a recipe could explain differences between training runs. That use is not shown in the paper."]
  ],
  gaps: "the function class for R, the networks and tasks, and the error of the recovered penalties."
},

"155691": {
  plain: "Probes and steering vectors assume that a concept is one direction, the same in every context. This theory paper asks how that comes to be during training. For each context, take the direction that encodes the concept; \"abstraction\" is how well these directions line up. For deep linear networks the authors solve the whole training trajectory of this alignment exactly. They also prove that a nonlinearity makes it worse.",
  beats: [
    "Six arrows from one point. Each arrow is the direction that encodes the same concept in one of six contexts. Example of the idea: the direction for \"plural\" measured on animal words, on tool words, and so on. Before training the arrows point all over. A probe fitted in one context would fail in another. A toy picture.",
    "Training runs and the six arrows close up into one bundle and turn mint. That alignment is abstraction. For deep linear networks the paper has an exact formula for this at every training step. The three lines on the right are what the formula says: where it ends depends on the geometry of inputs and targets, deeper networks reach more of it, and the scale of the initial weights sets the peak.",
    "Two bundles. Left, mint: the concept directions measured on the preactivations, the values before a neuron's nonlinearity. Tightly aligned. The gold arrow applies the nonlinearity (ReLU or erf). Right, violet: the same directions measured on the activations after it. The bundle has opened. This is the attenuation law.",
    "Inside the frame: exact theory for linear networks, proofs for ReLU and erf networks, and evidence in two open models. Outside: attention layers, and how large the effect is in real models. The abstract says \"evidence\" only."
  ],
  parts: [
    ["ONE CONCEPT · ITS DIRECTION IN 6 CONTEXTS", "For each context, the vector along which the representation changes when the concept changes, for example a difference of class means. Six contexts are drawn.", 0],
    ["ALIGNED = ABSTRACTION", "The paper's term: abstraction is high when the concept directions of all contexts are parallel. Then one probe or one steering vector works everywhere.", 1],
    ["ENDPOINT: DATA + TARGET GEOMETRY", "How aligned things are at the end of training is fixed by the structure of the inputs and of the targets together.", 1],
    ["INIT SCALE: SETS THE PEAK", "The size of the initial weights controls the maximum abstraction reached during training. \"Peak\" suggests it can go up and come down again.", 1],
    ["PREACTIVATIONS", "The input to a neuron's nonlinearity: weights times previous layer plus bias.", 2],
    ["ACTIVATIONS", "The output after the nonlinearity. In a transformer MLP: after the GELU or ReLU, before the output projection.", 2],
    ["attenuation law", "Proven for ReLU and erf: abstraction is weaker in activations than in preactivations. The abstract reports evidence for it in DINOv3 (a vision transformer) and Gemma 4 (an LLM).", 2]
  ],
  asks: [
    ["What does this mean for my probes?", "If you want a probe that transfers across contexts, the law says to read before the nonlinearity, not after. The abstract says the theory was used to improve probe generalisation in LLMs; that this is how is my reading."],
    ["Why would a nonlinearity hurt alignment?", "A ReLU zeroes a different set of neurons in each context. The same shift in preactivation then shows up in different coordinates after it. So directions that were parallel before are less parallel after."],
    ["How do ReLU and erf networks differ?", "Networks with erf, a smooth S-shaped function, behave close to the linear theory. In ReLU networks abstraction depends less on the geometry of the targets and more on the geometry of the inputs."]
  ],
  gaps: "the formal definition of abstraction, which layers of DINOv3 and Gemma 4 were measured, and the size of the probe gain."
},

"155585": {
  plain: "The models are vision classifiers, not LLMs. Every neuron outputs a number with a sign and a size. This paper asks which of the two the classification depends on, and the answer is almost only the sign. The pattern of plus and minus over all neurons, the \"sign code\", is enough to classify. You can replace all sizes with random noise and a ResNet still works. Flip a fifth of the signs and it fails.",
  beats: [
    "The grid shows the outputs of many neurons for one input image. Each cell is one neuron. The symbol and colour give the sign: mint for plus, violet for minus. The brightness gives the magnitude. The label on the right says the model works normally. A toy picture.",
    "The plus and minus symbols stay where they are, but the brightness of the cells now flickers at random: each magnitude has been replaced by noise, in every layer. The label on the right changes to \"about the same\". The network classifies almost as well with only the signs left.",
    "Now the opposite test. Some cells turn pink: their sign was flipped, plus to minus or minus to plus. One cell in five. The number on the right gives the outcome: with 20% of signs flipped, accuracy falls to chance, the level of guessing.",
    "Inside the frame: vision classifiers that are overparameterized (far more weights than needed to fit the data), across several architectures and datasets. Outside: language models, and small networks. The activations must be sign-preserving, so that neuron outputs can be negative."
  ],
  parts: [
    ["NEURON OUTPUTS · SIGN (COLOUR) AND MAGNITUDE (BRIGHTNESS)", "Activations of hidden units for one input. Sign: whether the value is above or below zero. Magnitude: its absolute value.", 0],
    ["accuracy: full", "Test accuracy of the unmodified trained model.", 0],
    ["SIGNS KEPT · MAGNITUDES NOW RANDOM NOISE", "An intervention during the forward pass: in every layer each activation keeps its sign and gets a random absolute value. Reported for residual networks.", 1],
    ["accuracy: about the same", "The abstract says performance \"barely changes\". A second test agrees: a k-nearest-neighbour classifier on the binary sign code alone is comparable to the full model.", 1],
    ["PINK = FLIPPED SIGN", "A neuron whose activation was multiplied by minus one. Which neurons are flipped is random.", 2],
    ["20%", "The share of signs flipped. Accuracy then drops to chance. So the sign pattern is where the class information sits.", 2]
  ],
  asks: [
    ["Why can the magnitudes be thrown away?", "The paper splits each logit into a part that comes from signs only and a rest that comes from magnitudes. The sign part grows with the square root of the layer width. In a wide network it dominates."],
    ["What does this say about generalisation?", "Inputs of the same class share similar sign codes. When a regulariser breaks that overlap, training accuracy stays high but test accuracy collapses. So shared sign patterns are what carries over to new inputs."],
    ["Does this hold in LLMs?", "Not tested. It would be a quick experiment on a residual stream: keep signs, randomise magnitudes. In LLM work, steering strength and SAE activations rely on magnitudes, so the answer could differ there."]
  ],
  gaps: "which architectures and activation functions, the exact accuracies, the noise distribution, and how k-NN on signs is set up."
}

});
