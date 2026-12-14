"use strict";
/* Group 4: the words beside the films of scenes/g4.js. Rules: SCENES.md, "The words beside the film". */
RUSH.context({

"155096": {
  plain: "This is a small transformer trained from scratch on Sudoku, not an LLM. Its training data are solving traces: a puzzle written as tokens, then the cells filled in one after another. The question is the Othello-GPT question: is there a board inside, and in which form? Here the board is linearly readable, but grouped by row, column and box, not cell by cell. A few neurons in the last MLP carry out one solving move.",
  beats: [
    "Left: a Sudoku board, a made-up example. The framed cell is the one to fill. Right: the glass slabs are the 8 layers, the columns are tokens of the trace, ending where this cell is asked for. Light runs up and the output is 5. Check it on the board: the row holds 1, 2, 9, the column 3, 4, 6, the box 7, 8. Only 5 is left.",
    "Three bands light up on the board: the ROW (blue), the COLUMN (violet) and the 3 by 3 BOX (mint) of the cell. These are the three groups where Sudoku forbids a repeated digit. In the tower two middle layers glow. Linear probes on the residual stream read the state of a whole row, column or box there. Which layers glow is the film's choice.",
    "Bottom centre: the nine CANDIDATES FOR THE CELL. Eight are crossed out because they already sit in the row, column or box. Top of the tower: one mint node in the last layer. It is one MLP neuron. It fires when exactly one candidate is left for one specific cell, and it raises the score of that digit. Solvers call this move a naked single.",
    "Inside the frame: one 8-layer model and the easiest solving move. Outside: harder moves, where several cells must be combined, and larger models."
  ],
  parts: [
    ["TOY EXAMPLE · SUDOKU BOARD", "A made-up puzzle. The model never sees a picture, only a token sequence. The abstract does not give the token format.", 0],
    ["8-LAYER TRANSFORMER", "Trained from scratch on solving traces: sequences that record how a solver fills the cells one by one. No language data.", 0],
    ["ROW · COLUMN · BOX", "The three constraint groups of a cell. No digit may appear twice inside any of them. Every cell belongs to one of each.", 1],
    ["row · column · box state", "What the probes read from the residual stream: per row, column and box, which digits are already used. The paper calls this a substructure world model.", 1],
    ["CANDIDATES FOR THE CELL", "The digits still allowed in the cell: 1 to 9 minus everything already in its row, its column and its box.", 2],
    ["1 candidate left", "One neuron of the final MLP layer, tied to one cell. Active when a single digit remains possible there. Its output raises that digit's logit.", 2]
  ],
  asks: [
    ["How is this different from Othello-GPT?", "Same recipe: train on move sequences, then probe for the board. The new point is the format. In Othello-GPT the probes found one feature per square. Here the clean linear readout is per row, column and box: the units the rules act on."],
    ["Why would rows be stored instead of cells?", "To fill a cell you only need the digits used in its row, column and box. If those three sets are stored directly, the last step is a simple check. Training rewards what predicts the next token, not what a human would draw."],
    ["Is this the whole solving algorithm?", "The abstract describes one move, the naked single, and calls the account end to end. It does not say what the model does on puzzles that need harder moves."]
  ],
  gaps: "the token format, which layers hold the row, column and box state, probe accuracy, and how many neurons form the circuit."
},

"154524": {
  plain: "This is not about LLMs. An implicit neural representation (INR) is a small MLP that stores one image in its weights: a pixel coordinate (x, y) goes in, the colour comes out. Cohort training fits many images at once with shared early layers, and those layers are reused to fit new images faster. The paper asks which shared layer to freeze, and trains an SAE on the hidden activations to see what the layers hold.",
  beats: [
    "Two grids, two networks. Each grid is an image read out of a network: ask it for the colour at every pixel coordinate and paint the answers. Left is a SIREN, an MLP with sine activations. Right is a Fourier-feature MLP: the coordinate first goes through fixed sines and cosines, then a normal MLP. Both rebuild the ring equally well. The ring is a toy picture.",
    "An SAE is trained on the hidden activations of each network. There is one activation vector per pixel coordinate, so pixels play the role that tokens play in an LLM. The violet light shows at which pixels one SAE latent is active. The paper calls a latent an atom. In SIREN the atom covers one small patch. In the Fourier MLP it follows the contour of the stored image.",
    "One atom is ablated: set to zero, the activation decoded back, the image rendered again. Left, the dark red cells: SIREN is damaged only where the atom was firing. Right, all red: the Fourier MLP image gets worse everywhere. PSNR is the usual image-quality score in decibels. A drop of 10 dB means ten times more squared error.",
    "Inside the frame: the two backbones, both cohort-trained. The number is the worst case for the Fourier MLP. For SIREN the abstract only says the damage stays local. Outside: other INR types, and signals that are not images."
  ],
  parts: [
    ["SIREN", "An INR backbone: an MLP whose activation function is a sine. Input is a coordinate, output is the signal value there.", 0],
    ["FOURIER-FEATURE MLP", "The other backbone (FFMLP). The coordinate is first mapped to sines and cosines of many frequencies, then fed to an ordinary MLP.", 0],
    ["fitted image · TOY EXAMPLE", "The image the network outputs when you query all pixel coordinates. The ring is made up for the film.", 0],
    ["COMPARABLE FIT QUALITY", "Both backbones rebuild the cohort of images about equally well. So the difference found later is not a quality difference.", 0],
    ["ATOM: ONE SMALL REGION", "A SIREN SAE latent. It fires in one confined area of the coordinate plane, whatever the images in the cohort show.", 1],
    ["ATOM: TRACES THE IMAGE CONTOUR", "A Fourier-MLP SAE latent. It fires across the whole image, along shapes of the memorised cohort images.", 1],
    ["DAMAGE STAYS LOCAL", "After removing one SIREN atom the error appears only in the region where that atom was active.", 2],
    ["−10.6 dB", "Largest PSNR drop from removing one Fourier-MLP atom out of 4096. PSNR: peak signal-to-noise ratio, higher is a better image.", 2]
  ],
  asks: [
    ["Where is the \"where to freeze\" part of the title?", "The film shows only the SAE half. The other half: when a new image is fitted, some early shared layers stay frozen. The best cut was at the layer whose weight matrix has the highest stable rank, a measure of how many directions the matrix really uses."],
    ["How is this SAE different from one on an LLM?", "Same tool. The data are different: one activation per pixel coordinate of each cohort image, not one per token. So a latent can be drawn as a map over the image, which is what the light shows."],
    ["What does the difference tell me?", "SIREN's dictionary is a tiling of space that does not depend on content. The Fourier MLP's dictionary is tied to the images it memorised. The authors read this as generalisation against memorisation."]
  ],
  gaps: "which layer the SAE reads, the cohort size, and the exact freezing results."
},

"152659": {
  plain: "Circuit analysis of an LLM is hard partly because attention is dense: every token reads a little from many earlier tokens, in every head. This paper takes a pretrained LLM and trains it further with a penalty on attention connections, under the constraint that the language-model loss stays where it was. The outcome is the same loss with about 0.4% of the attention edges, and much smaller task circuits.",
  beats: [
    "The glass slabs are the layers of a pretrained LLM, the columns are the six tokens below. Each gold arc is one attention edge: a later token reading from an earlier token in that layer. The counter says 90 edges are drawn. A real model has far more, one per head and token pair. Sentence and count are a toy example.",
    "Post-training runs. The arcs turn red and disappear one after another: the penalty pushes their attention weight to zero. Two mint arcs stay: \"is\" reads from \"key\", and \"is\" reads from \"box\". Which two stay is invented for the picture. The constraint is the important part: an edge may only go if the loss does not rise.",
    "Left: the model after post-training. Right: the two numbers from the abstract. About 0.4% of the attention edges are kept and the pretraining loss is retained. When a circuit for one task is then extracted, it has up to 100 times fewer edges between attention heads and MLPs.",
    "Inside the frame: models up to 7B parameters, judged by pretraining loss. Outside: larger models, and behaviour on data unlike the pretraining data. Also remember that you now study a changed model, not the original one."
  ],
  parts: [
    ["TOY EXAMPLE · PRETRAINED LLM", "A stand-in for the models in the paper. The abstract says only that they go up to 7B parameters.", 0],
    ["ATTENTION EDGES SHOWN", "Number of arcs drawn. One arc is one connection from a reading token to an earlier token in one layer.", 0],
    ["2 EDGES LEFT IN THIS PICTURE", "What survives the sparsity penalty in this toy. The real ratio is the one on the right, not 2 of 90.", 1],
    ["≈0.4%", "Share of attention edges that remain after post-training, as stated in the abstract.", 2],
    ["PRETRAINING LOSS RETAINED", "Next-token loss on pretraining data is the same as before. This is enforced as a constraint during the extra training.", 2],
    ["100×", "Best case: a task circuit found in the sparse model has up to 100 times fewer edges between heads and MLPs than in the dense model.", 2]
  ],
  asks: [
    ["How is this different from an SAE or a transcoder?", "Those leave the model untouched and build a sparse replacement next to it. Here the model's own weights are trained until its attention is sparse. No replacement error, but you interpret a new model."],
    ["What exactly counts as an edge?", "My reading: one entry of an attention pattern, a reading token and a source token in one head, with weight clearly above zero. The abstract says \"attention connectivity\" and gives no threshold."],
    ["Where do cross-layer transcoders come in?", "Transcoders explain MLPs; attention is the part of an attribution graph that stays hard. The abstract says sparse attention makes attribution through attention much simpler, so features and circuits fit in one view."]
  ],
  gaps: "which models, the form of the penalty, how an edge is counted, the cost of post-training, and which tasks the circuits are for."
},

"150770": {
  plain: "This is about EEG foundation models, not LLMs: transformers pretrained without labels on raw brain-wave recordings, then used for clinical tasks such as sleep staging or seizure detection. Doctors use a catalog of hand-made features, for example band power. For 63 such features the paper asks two things you know from LLM work: can a probe read the feature from the activations, and does erasing it hurt the task?",
  beats: [
    "Left: a head with electrodes and six wavy lines. Each line is the voltage at one electrode over time. That is EEG. The gold box marks a stretch with high alpha band power: strong waves at about ten per second. The arrow feeds the signal into the model. The violet dots are activations of one layer, one dot per piece of recording. The mint arrow is a ridge-regression probe: a direction along which band power can be read.",
    "The same dots after erasure. The two groups fall into one and turn pink: the direction that told them apart is gone. This is LEACE, a method that removes the linear subspace carrying one feature so that no linear probe can read it any more. Then the task classifier runs on the edited activations. The label on top goes from DIAGNOSIS: CORRECT to DIAGNOSIS: WORSE, so that information was in use.",
    "The bars count 945 units: 3 models times 5 tasks times 63 features. Mint, USED: the probe finds the feature and erasing it changes the result. The paper calls this representation-causal. Violet, ENCODED ONLY: the probe finds it but erasing it changes nothing. The remaining tenth is neither.",
    "The number is a third test: a transparent classifier that uses only the confirmed catalog features. How much of the model's lead over a random-feature baseline does it win back? On average about 79%. For depression almost all, for stress only about 56%. What is missing there is something the model uses that no catalog feature describes."
  ],
  parts: [
    ["EEG · SCALP VOLTAGE OVER TIME", "The raw input: one voltage trace per electrode on the head. The foundation model reads this directly, without hand-made features.", 0],
    ["alpha band power", "A classic hand-made feature: how strong the signal is in the alpha frequency range. One of 63 features in 6 families.", 0],
    ["EEG FOUNDATION MODEL · ONE LAYER", "Activations of one layer of CSBrain, CBraMod or LaBraM. The probing is repeated layer by layer.", 0],
    ["probe: band power", "Ridge regression from the activations to the feature value. If it predicts well, the feature is encoded in that layer.", 0],
    ["SUBSPACE ERASED", "LEACE-style erasure: the directions that covary with the feature are projected out, with the smallest possible change to everything else.", 1],
    ["DIAGNOSIS: CORRECT / DIAGNOSIS: WORSE", "Output of the clinical task classifier before and after the erasure. Five tasks: depression (MDD), stress, sleep staging, and two on abnormal events.", 1],
    ["USED / ENCODED ONLY", "USED: readable and erasing it hurts. ENCODED ONLY: readable but erasing it does nothing. Shares of the 945 units.", 2],
    ["≈0.56", "Stress task: the confirmed features recover about 56% of the model's advantage over the random baseline.", 3]
  ],
  asks: [
    ["How is LEACE different from ablating a probe direction?", "Removing the single probe direction often leaves the feature readable along other directions. LEACE uses the cross-covariance between activations and the feature to find the whole subspace, and guarantees that no linear probe can recover it."],
    ["What is the random-feature baseline for?", "It tells you how well a classifier does on features with no learned content. The model's lead over it is the thing to explain. Then you ask how much of that lead the known features give back."],
    ["What do I do with the result?", "Two things. Most of the textbook features are really used, so the models are less alien than feared. And the stress task has a large unexplained part: a place to look for new features, for example with an SAE."]
  ],
  gaps: "which layers are erased, the threshold for \"used\", and what the transparent classifier is."
},

"154110": {
  plain: "This is about safety monitors for LLMs. The usual monitor is a probe trained on safe and unsafe prompts, and it misses attack types it never saw. The alternative is anomaly detection: model only safe activations and flag what looks different. The trouble is that in thousands of dimensions everything looks different. The idea here: go to SAE latents, and compare a new input only on the few latents its nearest safe neighbours share.",
  beats: [
    "Each violet dot is the activation of one safe prompt inside an LLM. There are no unsafe examples anywhere. The pink ball is a new input that arrives at deployment. It lands close to the small group of dots. The question on screen: is it one of them or not?",
    "The small group next to the pink ball turns mint: these are its nearest safe neighbours. The arrow leads to their SAE codes. Each row is one prompt, each cell one SAE latent, bright means active. The neighbours share 4 active latents, framed in mint. All other latents are dimmed and ignored. The bottom row is the new input. On the 4 framed columns it does not match, so it is flagged.",
    "The chart is a schematic of the theorem. Left to right: SAE width, the number of latents. Up: how many safe samples the detector needs. The curve flattens like a logarithm. The proof says the samples needed grow polynomially with the number of locally shared latents, and only logarithmically with the width. So a much wider SAE costs little extra data.",
    "Inside the frame: several model architectures and datasets, safe data only. Outside: how many attacks are really caught compared with a supervised filter, and models where the linear representation hypothesis does not hold."
  ],
  parts: [
    ["ACTIVATIONS OF SAFE PROMPTS ONLY", "Hidden activations of an LLM on ordinary, harmless prompts. This is the only data the detector is built from.", 0],
    ["new input", "A prompt seen at deployment. Its activation is computed the same way and compared with the safe ones.", 0],
    ["NEIGHBOURS", "The safe prompts whose activations are closest to the new input. Their SAE codes are the reference.", 1],
    ["SAE FEATURES →", "Each column is one SAE latent. The SAE turns an activation into a long, mostly zero code. 26 columns here, thousands in a real SAE.", 1],
    ["SCORE ONLY THE 4 SHARED FEATURES", "The mask: keep the latents that are active in all neighbours, drop the rest. The number 4 is from the toy picture.", 1],
    ["OFF THE LOCAL PATTERN → FLAGGED", "On the kept latents the new input differs from its neighbours. That difference is the anomaly score.", 1],
    ["~ log(width)", "Shape of the sample-complexity bound in the SAE width. The curve is drawn by hand, not measured.", 2]
  ],
  asks: [
    ["How is this different from a harmfulness probe?", "A probe needs unsafe examples and learns one direction for the harms it saw. This needs none. It only asks whether the input looks like safe data, so a new attack type can be flagged too, and so can a harmless but unusual prompt."],
    ["Why not measure distance in the raw activation space?", "With thousands of dimensions and limited samples, distances are dominated by noise in directions that do not matter. Masking to the few locally active latents makes it a low-dimensional problem."],
    ["What is the linear representation hypothesis doing here?", "LRH: an activation is a sparse sum of concept directions. If that holds, an SAE recovers the concept space and nearby points share a small active set. The whole bound rests on this assumption."]
  ],
  gaps: "which models, layers and SAEs, how neighbours are chosen, the exact score, and every detection rate."
},

"154152": {
  plain: "A diffusion language model such as LLaDA does not write left to right. It starts from a row of [MASK] tokens and fills them in over several steps, the most confident positions first. BERT is the one-step relative. The paper puts SAEs on the hidden states at different mask ratios and searches for a small group of latents that together trace a curve for one concept, sentiment. Then it follows that curve while the text is unmasked.",
  beats: [
    "Top: six token slots. Four are revealed, two still say [MASK]. This is a diffusion LM in the middle of writing. Below: a cloud of dots. My reading: each dot is one input sentence, placed by the activations of one small group of SAE latents. Blue to violet is the sentiment of the sentence. So far it is a blob without order.",
    "The dots move onto an arc, from negative sentences (blue, left) to positive ones (violet, right). This is the claim: a few SAE latents taken together form a curved line, a one-dimensional manifold, along which sentiment is ordered. One latent alone does not show it. The grey note says the curve gets sharper when fewer tokens are masked.",
    "The gold bars under the two masked slots are reveal confidence: the model's top probability at that position. The most confident position is revealed first. The gold ball is an intervention: the activations are pushed along the curve. The bar under the fifth slot grows and \"great\" appears before \"truly\". On the right: the baselines that the feature groups beat.",
    "Inside the frame: one concept, two models, templates plus natural SST-2 reviews. Outside: any other concept and larger diffusion LMs. The abstract has no numbers for how strong the effects are."
  ],
  parts: [
    ["TOY EXAMPLE · TEXT APPEARS BY UNMASKING", "A made-up sentence. In a masked diffusion LM every position starts as [MASK] and is replaced by a token in some later step.", 0],
    ["[MASK]", "A position not yet written. The mask ratio is the share of positions still masked. It plays the role of the noise level.", 0],
    ["SAE FEATURE-GROUP COORDINATES", "The activations of a handful of SAE latents, used together as coordinates. The cloud is a sketch of sentences in those coordinates.", 0],
    ["sentiment curve", "The line the points fall on, ordered from negative to positive. The paper calls it a concept manifold.", 1],
    ["LESS MASKING → SHARPER CURVE", "The same group is measured at several mask ratios. With more text visible the ordering is cleaner. Schematic.", 1],
    ["REVEAL CONFIDENCE", "The probability the model gives its best token at a masked position. LLaDA unmasks high-confidence positions first.", 2],
    ["push along the curve", "A causal test: shift the group's activations towards one end of the curve and watch confidence and the recovered token.", 2],
    ["STRONGER THAN:", "The comparison methods: single SAE features, PCA directions, random feature groups, graph-based groups, and matched control edits.", 2]
  ],
  asks: [
    ["Why a group of features and not one sentiment feature?", "An SAE often cuts a continuous variable into several latents, each active on one part of the range. Each alone looks partial. Read together as coordinates they give the ordered curve."],
    ["Why is BERT in a paper about diffusion models?", "BERT is trained to fill in masked tokens, which is one denoising step. A masked diffusion LM does the same repeatedly from fully masked text. So BERT is the simple static case and LLaDA the generative one."],
    ["How is this different from a sentiment probe?", "A probe is supervised and gives one direction at one noise level. Here the group is found from SAE latents, checked on held-out data, and tracked over denoising time."]
  ],
  gaps: "which layers, whether one SAE or one per mask ratio, how candidate groups are built, and all effect sizes."
},

"154897": {
  plain: "A crosscoder is an SAE with one shared set of latents that reads and rebuilds several layers at once. The hope is a latent that follows one feature through the layers. This paper measures which layers really drive each latent and finds only one or two. So most latents are single-layer latents in disguise. The fix, the fmxcoder, ties the per-layer weights together with a low-rank factorization and hides random layers during training.",
  beats: [
    "Left: the LLM. Slabs are layers, columns are tokens. Right: the ball is one crosscoder latent. The six lines are its inputs, one from the residual stream of each layer. After a moment one line is thick and the note says ONE LAYER DRIVES IT. The other layers have weights too, but they add almost nothing to the latent's activation.",
    "The test: hide one layer and watch the latent. First the driving layer of the standard crosscoder is cut and the ball goes dark. Then the ball turns mint. It is now an fmxcoder latent and all six lines are thick. Another layer is masked, the red slab, and the latent still fires. In training this masking happens at random, so a latent that leans on one layer is penalised.",
    "Three results across four LLMs. Sparse probing on the latents improves by 10 to 30 F1 points. Reconstruction error drops by a quarter to a half. An LLM judge finds 3 to 13 times more latents that fire on one coherent concept.",
    "Inside the frame: the four models. Outside: larger models, and a human check of the coherence scores, which come from an LLM judge."
  ],
  parts: [
    ["TOY EXAMPLE · LLM", "Stands for GPT2-Small, Pythia-410M, Pythia-1.4B and Gemma2-2B. Six layers are drawn; the layers actually covered are not in the abstract.", 0],
    ["crosscoder latent", "One unit of a standard crosscoder: a sparse dictionary with an encoder and decoder weight per layer and a single shared activation.", 0],
    ["ONE LAYER DRIVES IT", "The paper's functional coherence metric: how many layers really contribute to the activation. On average one or two.", 0],
    ["mask", "Stochastic layer masking. A random layer's input is dropped during training and the latent is penalised if its contribution collapses.", 1],
    ["fmxcoder latent", "Factorized masked crosscoder. Per-layer weights of every latent are built from a shared cross-layer basis through a low-rank tensor factorization.", 1],
    ["1 LAYER MASKED: STILL FIRES", "The goal state: the latent reads the same feature from several layers, so losing one does not switch it off.", 1],
    ["+10–30", "Gain in mean probing F1 over standard crosscoders. It also passes per-layer SAE baselines, which standard crosscoders do not reach.", 2],
    ["3–13×", "More semantically coherent latents than a standard crosscoder, as rated by an LLM judge.", 2]
  ],
  asks: [
    ["Decoder norms are spread over layers. Is that not enough?", "No. Decoder norm says where a latent writes. Functional coherence asks which layers' input makes it fire. A latent can write a little everywhere and still be switched on by one layer only."],
    ["What does the low-rank factorization do?", "A standard crosscoder has a free weight vector per latent and per layer. Here those vectors are combinations of a small shared set of cross-layer patterns. A latent cannot have unrelated weights in each layer."],
    ["What do layer-local latents look like?", "The abstract's examples: coherent cross-layer latents detect concepts such as US states and cities. Layer-local ones fall back to surface patterns such as digit detectors."]
  ],
  gaps: "the factorization and its rank, the formula for functional coherence, which layers are covered, and the probing datasets."
},

"154955": {
  plain: "The model is ESM-2, a protein language model: a BERT-style transformer whose tokens are amino acids, not words. An SAE on it works as on an LLM, but naming the latents is hard, because nobody can read a protein. Until now names came from database labels of whole proteins. This paper names latents by 3D shape: at the residues where a latent fires, what does the protein backbone look like?",
  beats: [
    "Left: a protein backbone, one ball per residue (one amino acid): a coil, a loop, then a zigzag. Middle: the beam is the ESM-2 activation at a residue, going into the SAE (the prism). Right: the SAE latents. Two fire and both carry the same name, \"database label X\". That is an annotation of the whole protein, such as its family. It does not say which residues matter.",
    "One latent is traced back to the residues where it fires. The mint ball flies to the coil, the coil lights up and gets the tag helix. The latent is renamed \"fires on helix\". The shape is computed from the 3D positions of the Cα atoms, one central carbon atom per residue. So every residue gets a geometric description without a human label.",
    "The second latent had the same database label. Traced back, it fires on the zigzag part, a strand (blue). One database label was hiding two latents that respond to different shapes. The abstract also says geometry gives names to many latents that had none.",
    "Inside the frame: the smallest ESM-2, all layers. Outside: larger protein models, and whether these latents cause the shape. An ablation changes contact predictions, but the abstract itself calls that a hint."
  ],
  parts: [
    ["TOY EXAMPLE · BACKBONE, ONE BALL PER RESIDUE", "A drawn protein chain. Each ball is the Cα atom of one amino acid. Real 3D coordinates come from a structure, not from ESM-2.", 0],
    ["ESM-2 activation", "Hidden state of ESM-2 at one residue position, the same thing as a residual stream vector at one token. The SAE input.", 0],
    ["SAE · TOY LABELS", "A sparse autoencoder on ESM-2 8M activations. The names next to its latents are invented for the film.", 0],
    ["database label X", "The old type of name: a protein-level annotation from a biology database, given to every latent that fires on proteins with that label.", 0],
    ["helix", "A local backbone shape: the chain winds like a spring. The film's example of a geometric annotation.", 1],
    ["fires on helix / fires on strand", "The new type of name: the backbone shape found at the residues where the latent is active.", 1],
    ["strand", "Another local shape: the chain runs stretched in a zigzag. Several strands side by side form a sheet.", 2],
    ["SAME DATABASE LABEL DIFFERENT GEOMETRY", "The result in one line: geometry splits latents that the database could not tell apart.", 2]
  ],
  asks: [
    ["ESM-2 sees only sequence. Where does the 3D shape come from?", "From outside the model: structures of the same proteins. Geometry is only the source of labels. That latents line up with it shows the sequence model picked up structure, which fits with ESM-2 being used for structure prediction."],
    ["How is this different from autointerp with an LLM?", "Autointerp shows top-activating sequences to an LLM and asks for a description. Here a fixed set of geometric measurements is correlated with each latent, residue by residue. No LLM, and the label is local."],
    ["What is the ablation on contact predictions?", "A contact map says which residue pairs are close in 3D, and it can be predicted from ESM-2. The authors switch off SAE latents and see the predicted contacts change. They call it a hint, not proof."]
  ],
  gaps: "the geometric descriptors (helix and strand are the film's examples), where structures come from, coverage numbers, and effect sizes."
}

});

RUSH.context({

"155185": {
  plain: "An SAE describes activations as a sparse sum of straight directions. That is exact only if the activations lie on something flat. If they lie on a curved surface, straight pieces always leave an error, however many latents you add. This paper takes 844 public Gemma Scope SAEs across the layers of Gemma 2 2B and 9B, fits per layer how the reconstruction error falls with SAE width, and shows that the geometry of the layer predicts it.",
  beats: [
    "Two rows of violet dots. Each row stands for the activations of one layer, drawn as a line: LAYER A is almost straight, LAYER B is bent. The mint segments are what an SAE has to offer: straight pieces, here 2. On the flat layer they cover the dots. On the curved layer the pink lines are the gaps between dots and pieces. That gap is the reconstruction error. Real activations have thousands of dimensions; this is a toy.",
    "Left: the pieces go from 2 to 4 to 8, as a wider SAE has more latents, and the gaps shrink. Right: a schematic chart. Left to right is SAE width, up is reconstruction error, one curve per layer. Both fall, but at different speed and to different levels. The authors fit such a curve to each of 68 layers, using 844 SAE checkpoints from Gemma Scope, the public SAE collection for Gemma 2.",
    "The dashed pink line is the floor: the error level that layer B's curve does not go below. The paper calls it the geometric wall. The finding: four geometric measurements of a layer, among them curvature and intrinsic dimension, predict how fast its error falls with width. Layers that are more curved keep a higher floor. The regression fitted on the 2B model also predicts the layers of the 9B model.",
    "Inside the frame: one model family and its public residual-stream SAEs. Outside: other model families. And the floor itself could only be fitted at a few layers, where SAEs of enough different widths exist."
  ],
  parts: [
    ["LAYER A · NEARLY FLAT", "A layer whose residual activations lie close to a flat subspace. Sparse linear directions fit it well. Schematic.", 0],
    ["LAYER B · CURVED", "A layer whose activations lie on a bent surface (a curved manifold). Straight directions can only approximate it.", 0],
    ["MINT: SAE PIECES · PINK: ERROR", "Mint: the straight segments a sparse dictionary can use. Pink: distance from the data to the nearest segment, the reconstruction error.", 0],
    ["SAE WIDTH", "Number of latents in the SAE. Gemma Scope has several widths per layer, which makes the fit possible.", 1],
    ["RECONSTRUCTION ERROR", "How far the SAE output is from the true activation. The curves are drawn by hand to show the idea.", 1],
    ["844", "SAE checkpoints used: residual-stream SAEs from Gemma Scope over 68 layers of Gemma 2 2B and 9B together.", 1],
    ["floor: the geometric wall", "The error that stays as width grows. The paper reads it as a limit set by the data's shape, not by SAE size.", 2],
    ["FIT ON 2B PREDICTS 9B", "The coefficients linking geometry to scaling, learned on one model, predict the per-layer exponents of the other.", 2]
  ],
  asks: [
    ["What are intrinsic dimension and curvature?", "Intrinsic dimension: how many coordinates you need locally to describe the data. A crumpled sheet of paper is 2-dimensional inside a 3D room. Curvature: how fast the surface bends away from its flat tangent."],
    ["Why can a wider SAE not remove the error?", "Straight pieces fit a curve like a polygon fits a circle. More pieces help, but with a fixed number of active latents a second-order gap remains. The abstract says the measured floors are consistent with this."],
    ["What do I do with this?", "If one layer reconstructs badly, a bigger SAE may not fix it. Estimate the geometry of that layer first. It also suggests where non-linear feature methods are needed."]
  ],
  gaps: "the four geometric summaries and how they are estimated, the form of the scaling law, and how good the prediction is."
},

"155537": {
  plain: "A simple sanity test for an SAE. Encode an activation into latents and decode it back. Now feed the decoded vector in again. If the latents are a faithful description, the second encoding gives the same latents. In mathematics a map with f(f(x)) = f(x) is called idempotent. The paper runs this test on trained SAEs and finds that most are far from it. Then it adds a loss term that brings them closer.",
  beats: [
    "Left: the beam is an LLM activation x going into the SAE (the prism). Right: the SAE latents. On the first pass a few light up. The gold arc is the loop: the SAE's output is decoded to an activation and encoded once more. On the second pass a different set of latents is lit, in pink. The label says PASS 2: OTHER FEATURES.",
    "The loop runs a third time and the active set changes again. The bars on the right show the norm of the latent vector at each pass: it grows from pass to pass. These are the two failure modes named in the paper: exploding norms and unstable active sets. The bars are a schematic, the abstract has no numbers.",
    "The label + IDEMPOTENCY LOSS marks a change in SAE training: an extra term punishes the difference between the latents of the first and the second pass. Now the second pass, in mint, lights nearly the same latents as the first, and the bars stay level.",
    "Inside the frame: the re-encoding test on trained SAEs. Outside: how large the effect is and what the new loss costs in reconstruction. The abstract names no models."
  ],
  parts: [
    ["activation x", "A hidden activation of a transformer, the normal SAE input. The abstract does not say which model or layer.", 0],
    ["SAE", "A trained sparse autoencoder. The paper tests several and says most fail the test.", 0],
    ["decode, then encode again", "The idempotency test: latents to reconstruction, then the reconstruction through the encoder again. Repeat as often as you like.", 0],
    ["PASS 2: OTHER FEATURES", "The set of active latents after re-encoding differs from the first set. The latent indices lit here are invented.", 0],
    ["LATENT NORM · SCHEMATIC", "Length of the latent vector at each pass. In an idempotent SAE all bars would be equal.", 1],
    ["+ IDEMPOTENCY LOSS", "An auxiliary training term that asks encode(decode(z)) to be close to z. Added to the usual reconstruction and sparsity terms.", 2],
    ["PASS 2: CLOSE TO PASS 1", "With the new loss the re-encoded latents stay near the original ones.", 2]
  ],
  asks: [
    ["Why should the second pass give the same code at all?", "The reconstruction is by construction an exact sparse sum of dictionary directions. If the encoder cannot read those same latents back from it, the encoder is not reporting which directions are present."],
    ["Why does it fail in normal SAEs?", "Training only asks the output to be close to the input. Nothing ties the encoder to the decoder on the SAE's own outputs. The abstract also reports strong sensitivity to the scale of the input."],
    ["What do I do with this?", "It is a cheap test for any SAE you use: encode, decode, encode, then compare the active sets. If they differ a lot, be careful with edits that change latents and decode back."]
  ],
  gaps: "which SAEs and models, how far they are from idempotent, the exact loss, and its cost in reconstruction."
},

"156118": {
  plain: "Tested on vision data, not on LLMs. A standard SAE turns its input into one number per concept: how strongly it is present. For data with a spatial layout that loses where the concept is. This paper builds an SAE whose latents are functions over the input grid, using a Fourier neural operator: a network type from physics simulation that acts on functions and works at any sampling resolution.",
  beats: [
    "Left: the input, an 8 by 8 grid of values with two bright spots. Read it as an image, or as a map of values over image positions. Top right: three balls, the latents of a standard SAE. Concept 1 and concept 3 are on, concept 2 is off. One number each. Nothing says which bright spot belongs to which concept.",
    "Three mint grids appear below the balls. In the SAE neural operator the activation of a concept is a map with the shape of the input. Concept 1 fires at the top left, concept 3 at the bottom right, concept 2 nowhere. Two kinds of sparsity work together: few concepts are active (concept sparsity) and each is active in a small region only (domain sparsity).",
    "The input changes to a 16 by 16 grid: the same content sampled more finely, a resolution not seen in training. The concept maps get finer too and stay in the same places. The balls of the standard SAE are crossed out in red: it fails at the new resolution.",
    "Inside the frame: vision data and one operator type. Outside: LLM activations, and how large the gain is. Not drawn: \"lifting\", a first map to more channels, which the authors show speeds up SAE training."
  ],
  parts: [
    ["TOY INPUT · 8×8 GRID", "The data the SAE reads, as values over a grid of positions. Whether these are pixels or activations of a vision model is not in the abstract.", 0],
    ["STANDARD SAE · ONE NUMBER PER CONCEPT", "An ordinary SAE: the whole input becomes one vector, each latent is a scalar.", 0],
    ["concept 1: on", "One latent. In the standard SAE it only says present or absent.", 0],
    ["SAE NEURAL OPERATOR · ONE MAP PER CONCEPT", "The new SAE (SAE-NO). Each latent is a function over the input domain: it says where and how the concept appears.", 1],
    ["TOY INPUT · 16×16 GRID", "The same signal at double resolution. A neural operator is defined on the function, not on a fixed number of grid points.", 2],
    ["STANDARD SAE · FAILS AT THE NEW RESOLUTION", "The abstract states that standard SAEs fail at unseen resolutions and domain sizes, while the SAE-FNO carries over.", 2]
  ],
  asks: [
    ["What is a Fourier neural operator?", "A layer that moves the input grid to frequencies with an FFT, multiplies the low frequencies with learned weights, and moves back. The weights live in frequency space, so they apply to any grid size. It was made for solving physics equations."],
    ["How is this different from an SAE per patch?", "A per-patch SAE also gives a map per latent, but every position is encoded alone. Here one concept is one operator over the whole domain, so nearby positions are tied together. This is my reading of the abstract."],
    ["Does this matter for LLM work?", "Not directly. Nothing was tested on language models. The idea would map to latents that are functions over token positions, not one number per token."]
  ],
  gaps: "what the input is (pixels or activations), the datasets, and every number."
},

"150805": {
  plain: "Normally you cannot say what one weight of a transformer does: features are in superposition, so a weight serves many things at once. Weight-sparse transformers (Gao et al. 2025) are language models trained so that most weights are exactly zero. The claim tested here is that the surviving weights each do one describable thing. An LLM pipeline writes, for one weight, a sentence on when it matters. Held-out data tests the sentence.",
  beats: [
    "The grid is one weight matrix of an ordinary, dense transformer. Each cell is one weight; brighter means larger. Every cell is filled. The gold frame picks one cell and asks: what does this one do? For a dense model there is usually no short answer.",
    "The second grid is the same type of matrix in a weight-sparse model. Most cells are dark: those weights were trained to zero. One surviving weight is framed. The box on the right is the LLM's account, a sentence of the form \"this weight matters when ...\". The sentence shown is invented. The second line says the account was tested on examples the LLM had not seen, and held.",
    "The two bars are ranges, not single values. Up is the share of nonzero weights whose account passed the test. Sparse models: 17 to 35%. Dense controls: 5 to 9%. The controls are a dense model of the same design and Pythia-70m.",
    "Inside the frame: two sparse models and two dense controls, all small. Outside: larger models, and why most surviving weights still have no verified account."
  ],
  parts: [
    ["DENSE MODEL", "A transformer trained the normal way. Nearly all weights are nonzero and the weight basis does not line up with features.", 0],
    ["weight matrix", "A sketch of one parameter matrix, 10 by 10 cells. Which matrix (attention or MLP) is not specified.", 0],
    ["this one: ?", "The question of the paper: take any single nonzero parameter, without choosing a behaviour first, and say what it does.", 0],
    ["WEIGHT-SPARSE MODEL", "A transformer trained with a constraint that forces most weights to zero. The method is from Gao et al. 2025.", 1],
    ["most weights trained to zero", "Sparsity is part of training, not pruning afterwards. The few weights left must carry the whole computation.", 1],
    ["TOY EXAMPLE · LLM ACCOUNT", "A short text written by an LLM that says in which contexts the weight matters. The quote example is made up.", 1],
    ["held-out examples: confirmed", "The account is used to predict new cases. Only accounts that predict well count as verified.", 1],
    ["NONZERO WEIGHTS WITH A VERIFIED ACCOUNT", "The result metric. Sparse 17–35%, dense 5–9%.", 2]
  ],
  asks: [
    ["How do you find when a weight \"matters\"?", "The abstract does not say. A natural way: set the weight to zero and see on which inputs the output changes most. The LLM reads those inputs and writes the rule. This is my guess at the pipeline."],
    ["How is this different from circuit finding?", "A circuit starts from a behaviour and finds the parts, so it is local to one task. This starts from a part and asks for all it does. It is like autointerp for SAE latents, but the unit is a real parameter of the model."],
    ["Is 35% a lot?", "It is several times the dense share. But most surviving weights still have no verified account, and the models are small."]
  ],
  gaps: "how \"matters\" is measured, the pass threshold, the model sizes, and how much performance the sparse models lose."
},

"155046": {
  plain: "This is model diffing for reasoning models. Take a base LLM and its reasoning fine-tune, for example Qwen2.5-Math-7B and DeepSeek-R1-Distill. What changed inside? The authors keep the base model's MLPs and train a small sparse transcoder only for the difference: fine-tuned MLP output minus base MLP output. So every feature of this adapter is, by construction, a feature of the fine-tuning.",
  beats: [
    "The tower is the LLM. Slabs are layers, columns are the tokens of a math answer. As BASE MODEL it continues with something short. Then the label changes to AFTER FINE-TUNING and the next token is \"Wait,\". That is the hesitation typical for reasoning models, and it comes with much longer answers.",
    "Two MLP layers glow in the tower. The beam on the right is the input of one MLP, going into the transcoder adapter (the prism). A few features are active. Their decoded sum travels back along the arrow: + change in MLP output. So base MLP plus adapter imitates the fine-tuned MLP. There is one adapter per MLP layer; one is drawn.",
    "One feature is crossed out, labelled hesitation features. With these removed the model writes \"So\" where it wrote \"Wait,\" before, and answers get shorter. The number: about 2.4% of the 5.6k adapter features carry the hesitation. They were found with attribution graphs whose edges run through the base model's weights.",
    "Inside the frame: two model pairs. The two case studies use the 7B pair only. Outside: changes in attention weights, and other types of fine-tuning. Accuracy is often unaffected by the removal, not always."
  ],
  parts: [
    ["TOY EXAMPLE · LLM", "Stands for one model of a pair. The pairs: Qwen2.5-Math-7B with DeepSeek-R1-Distill-Qwen-7B, and Qwen2.5-32B with QwQ-32B.", 0],
    ["BASE MODEL / AFTER FINE-TUNING", "Same architecture, two sets of weights: before and after reasoning training.", 0],
    ["Wait,", "A hesitation token. Reasoning models write it when they re-check a step. The token sequence here is a toy.", 0],
    ["MLP input", "The residual stream vector that goes into one MLP layer. The adapter reads the same input as the MLP.", 1],
    ["TRANSCODER ADAPTER", "A sparse dictionary trained to output what fine-tuning added to this MLP. Input: MLP input. Target: fine-tuned minus base MLP output.", 1],
    ["+ change in MLP output", "The adapter's output is added to the base MLP's output. Base model plus adapters can be run and benchmarked as a model.", 1],
    ["hesitation features", "Adapter features that the attribution graphs link to \"wait\" tokens. Necessary and sufficient for them, the abstract says.", 2],
    ["≈2.4%", "Share of adapter features, out of 5.6k in total, to which hesitation is traced. 7B pair.", 2]
  ],
  asks: [
    ["How is this different from a crosscoder diff?", "A crosscoder learns one dictionary for both models, and you then search for latents that belong to one model only. Here the base computation is kept as it is and only the difference is learned, so every feature concerns the change."],
    ["Why is the difference easier than the full MLP?", "Fine-tuning changes little compared with all an MLP does. A small target needs few features: the adapters reconstruct well with about ten times fewer active features than typical transcoders."],
    ["What did they learn about \"Wait\"?", "It depends largely on base model computation. The few adapter features switch on machinery that was already there. Many other adapter features are unrelated to reasoning structure, and those affect benchmark scores more than length."]
  ],
  gaps: "the adapter sizes, how changes in attention are handled, and the benchmark numbers."
},

"148782": {
  plain: "This is cryptography, not an LLM. Learning With Errors (LWE): there is a secret vector s. You see many pairs (a, b), where b is the dot product of a and s plus a little noise, modulo some number. Find s. Post-quantum encryption relies on this being hard. Small transformers trained to predict b from a have been used to recover sparse binary secrets. This paper opens such a model and finds where the secret sits: in the positional embeddings.",
  beats: [
    "Top right: SECRET s, a hidden vector of zeros and ones. Eight bits here, as a toy. Left: the encoder-only transformer. Its input tokens are the numbers a₁ to aₙ of one sample and it should output b. It gets b wrong almost every time: the red label. But the mint line says the secret can still be recovered from the model. So it learned something about s without solving its training task.",
    "Small nodes run down the layers: at every layer the authors probe, run PCA and intervene. The search ends at the bottom slab, the positional embeddings: one learned vector per input position. The violet row shows them reduced to one value per position. Compare it with the gold row above: it is brighter where the secret bit is 1, but not clean.",
    "WITH L1: the model is trained with an L1 penalty on the positional embeddings, which pushes entries that are not needed to zero. The mint row is now on exactly where the secret has a 1 and off elsewhere. The secret is read from the weights. Before, getting it out of the model needed a costly extra procedure.",
    "Inside the frame: sparse binary secrets and encoder-only models. Outside: secrets with other values, and problems of the size used in real cryptography. The abstract gives no recovery rates."
  ],
  parts: [
    ["SECRET s", "The hidden vector the attacker wants. Binary and sparse: mostly zeros, a few ones. The eight bits shown are invented.", 0],
    ["ENCODER-ONLY TRANSFORMER", "A small BERT-style model trained from scratch on LWE samples. Input: the coefficients a. Target: the number b.", 0],
    ["b: wrong", "The model's exact-match accuracy on its training objective is near zero. It is still useful for the attack.", 0],
    ["positional embeddings", "The learned vector added at each input position. Position i always holds coefficient aᵢ, which pairs with secret bit sᵢ.", 1],
    ["POS. EMBED.", "The positional embeddings drawn as one cell per position, bright for a large value. Schematic.", 1],
    ["ONE VALUE PER POSITION, AFTER PROJECTION", "Each embedding vector is reduced to one number, for example along a principal component. The abstract does not give the projection.", 1],
    ["WITH L1", "The same model type trained with an L1 sparsity penalty on the positional embeddings.", 2],
    ["THE SECRET, READ FROM THE WEIGHTS", "After L1 training the pattern of nonzero positional embeddings matches the secret's ones.", 2]
  ],
  asks: [
    ["Why would the secret land in the positional embeddings?", "Coefficient aᵢ counts for b only if bit sᵢ is 1. So \"does this position count\" is a fixed fact per position, and the positional embedding is the parameter that stores one fixed thing per position. This is my reading."],
    ["How can a model that predicts wrongly be useful?", "Exact match on b is a harsh score. The model can still react differently to positions where the secret is 1. Earlier attacks used that by feeding special inputs and comparing outputs."],
    ["How is this interpretability of LLMs?", "It is not. It is the same toolbox, probes, PCA and interventions, on a small transformer. And one more case where a sparsity penalty in training makes a parameter directly readable."]
  ],
  gaps: "dimension, modulus and noise of the LWE problem, the projection used, and how often the secret is fully recovered."
},

"150450": {
  plain: "FLUX is a text-to-image diffusion model built as a transformer: text tokens and image-patch tokens run through the same blocks, and the image is refined from noise over several steps. The paper brings attribution graphs, as you know them from LLMs, to this model. It trains transcoders for the MLPs of FLUX.1[schnell], swaps them in, and traces feature-to-feature paths from a word of the prompt to a region of the image.",
  beats: [
    "Top: the prompt. Left column of nodes: four of its text tokens. The unnamed nodes are features inside the MLPs of the diffusion transformer. Right: the grid is the image in the middle of denoising, one cell per image patch, with two blobs for the cube and the ball. Many paths lead from words to image. Which one makes the cube red, and not the ball?",
    "Each MLP is replaced by a transcoder: sparse features that predict the MLP output from its input. The transcoder also gets the denoising timestep, because the same MLP does different work at high and at low noise. The rest of the network is made linear, so the influence of one feature on another is exact. The mint path is one circuit found this way, from \"red\" and \"cube\" to the image.",
    "Now an intervention. First, in pink, steering with an SAE feature: the change spreads over the whole image. Then, in mint, an edit along the circuit: only the patches of the cube change. The grids are a sketch of the claim \"more precise\"; the abstract has no numbers.",
    "Inside the frame: one model, and transcoders on MLPs. Outside: other diffusion transformers. Attention is not explained by features here, it is held fixed."
  ],
  parts: [
    ["TOY EXAMPLE", "A prompt with two objects and two colours, the standard test for attribute binding. Not taken from the paper.", 0],
    ["red · cube · blue · ball", "Text tokens of the prompt, the inputs of the graph. In FLUX they run in their own stream next to the image tokens.", 0],
    ["TEXT TOKENS → MLP FEATURES → IMAGE", "Reading direction of the graph. Middle nodes are transcoder features of MLP sublayers. The right end is image patches.", 0],
    ["IMAGE, PARTLY DENOISED", "The picture at an intermediate step, as a coarse grid. Brighter cells mark where the two objects are forming.", 0],
    ["attribute-binding circuit", "A small set of features and edges that carries \"red\" to the patches of the cube. Found by exact attribution through the transcoders.", 1],
    ["SAE STEERING: EFFECT SPREADS", "The baseline: scale one SAE feature. Parts of the image that should stay the same change too.", 2],
    ["CIRCUIT EDIT: THE CUBE ONLY", "The paper's intervention: change features along the traced circuit. The effect stays on the target object.", 2]
  ],
  asks: [
    ["How is this different from attribution graphs in an LLM?", "Same recipe: transcoders, the rest linearized. Three differences: two token types (text and image) that exchange information, the output is image patches and not a logit, and the model runs several denoising steps."],
    ["What is attribute binding?", "Attaching each property to the right object: red to the cube, blue to the ball. Image generators often swap or leak such properties. The circuits here are used to explain those errors."],
    ["What does \"double-stream MM-DiT\" mean?", "Multimodal diffusion transformer. Text tokens and image tokens have separate weights, two streams, but attend to each other. How \"red\" crosses from the text stream to image patches is one of the questions traced."]
  ],
  gaps: "which layers get transcoders, how paths cross denoising steps, and all numbers on faithfulness and edit precision."
},

"153589": {
  plain: "Knowledge distillation trains a small student LLM to copy the outputs of a large teacher. Nothing forces the student to compute them the same way. This paper adds a loss on the inside. For the same input, build an attribution graph from transcoders for the teacher and for the student, and penalise the student when its pathways differ from the teacher's. Graphs of different size are compared with optimal transport.",
  beats: [
    "Two clouds of nodes. Left: the teacher's attribution graph. Nodes are transcoder features, thin lines are attributions between them. The bright violet path is the route by which the teacher computes its answer. Right: the student, with fewer nodes. Its pink path is a different route. Both give the SAME OUTPUT, so normal distillation is satisfied.",
    "Gold arcs connect nodes of the teacher's path with nodes of the student. This is the matching. Optimal transport compares two sets of different size: find the cheapest plan to move the mass of one set onto the other, and take the cost of that plan as the distance. This cost is added to the distillation loss. The student's lit path changes to the mint one: aligned pathway.",
    "The student graph shrinks, and the label says SMALLER STUDENT → LARGER GAIN: the extra loss helps most when the student is much smaller than the teacher. The line at the bottom sums up the tests: gains in 2 model families with 6 different distillation objectives.",
    "Inside the frame: three instruction-following benchmarks plus math. Outside: how large the gains are, and whether the circuits stay aligned on other data. The proof covers MLP computation, not attention."
  ],
  parts: [
    ["TOY EXAMPLE · TEACHER GRAPH", "Attribution graph of the large model on one input, built with transcoders. The layout is random, for illustration.", 0],
    ["teacher pathway", "A chain of features with strong attributions between them: the teacher's route to the output.", 0],
    ["STUDENT", "The small model being trained. It gets its own transcoder-based attribution graph.", 0],
    ["another route", "The student reaches the same output through features that do not correspond to the teacher's.", 0],
    ["SAME OUTPUT", "What standard distillation checks: the output distributions of teacher and student match.", 0],
    ["OPTIMAL-TRANSPORT PATHWAY MATCHING", "The new loss of Meta Circuit Distillation (MCD): the transport cost between teacher pathways and student pathways.", 1],
    ["aligned pathway", "The student's route after training with the extra loss: it mirrors the teacher's.", 1],
    ["SMALLER STUDENT → LARGER GAIN", "The abstract: the largest gains come under aggressive compression.", 2]
  ],
  asks: [
    ["The two models have different features. How can they be matched?", "Optimal transport needs no one-to-one map. Each teacher feature is spread softly over student features so that the total cost is smallest. How the cost between two features is defined is not in the abstract."],
    ["How is this different from matching hidden states?", "Older methods pull the student's hidden states or attention maps towards the teacher's, layer by layer. That fixes what is represented. This targets which feature feeds which, the wiring."],
    ["Is this interpretability?", "It uses interpretability tools as a training signal. No circuit is read or named. Still a useful test: if transcoder circuits are real mechanisms, copying them should help, and the abstract says it does."]
  ],
  gaps: "the models, where the transcoders come from, the transport cost, the extra compute, and the size of the gains."
}

});

RUSH.context({

"153801": {
  plain: "When you ablate one head or MLP, later components often compensate and the output hardly moves. This is self-repair, and it makes single-component ablation a weak test of importance. The paper proposes an automatic way to trace a whole path of components from input to decision without listing all possible paths. Its test for a good path: ablate the path and little self-repair is left. The abstract names no model, so the film shows a generic transformer classifier.",
  beats: [
    "The tower is a transformer that classifies its input. Slabs are layers, columns are the input tokens x₁ to x₄, and the output on top is class A. One component is knocked out: the gold cross labelled ablate. Two layers above, another component lights up violet. That is self-repair: it makes up for the loss and the output is still class A. So this ablation tells you little.",
    "The mint line is a decision path found by the method: a chain of components from the bottom layer at x₁, up through the layers and across token positions, to the output position. Each ball is one component on the path. The method returns this whole chain directly. Listing every possible path is not feasible, because their number explodes with depth.",
    "All components on the path are ablated together: the red crosses. The output changes to \"lost\". The class signal is gone and the rest of the network does not repair it. Top right is the second finding: the same paths are used for several classes, so the routes for class information are shared modules.",
    "Inside the frame: ablation of whole paths, on classification. Outside: which models and data this was run on, and how much self-repair remains. The abstract gives neither."
  ],
  parts: [
    ["TOY EXAMPLE · TRANSFORMER CLASSIFIER", "A generic stand-in. The abstract says \"transformers\" and \"categorical information\" and names no model or dataset.", 0],
    ["class A", "The model's decision: the predicted category for this input.", 0],
    ["ablate", "Remove the output of one component, for example by setting it to zero or to its mean, and run the rest of the model.", 0],
    ["self-repair", "A later component changes its output after the ablation and restores most of the original answer. Known from LLM work on IOI.", 0],
    ["decision path", "The chain of components that the method traces from input to output. What counts as a component is not in the abstract.", 1],
    ["lost", "The output after the whole path is removed: the correct class is no longer predicted.", 2],
    ["PATH ABLATED: LITTLE REPAIR", "The paper's evidence. Self-repair after ablating path components is much lower than after ablating components off the path.", 2],
    ["PATHS ARE SHARED ACROSS CLASSES", "Different classes travel along the same paths. The abstract calls this a modular, class-shared mechanism.", 2]
  ],
  asks: [
    ["How is this different from path patching or ACDC?", "Path patching tests a path that you propose. ACDC-style methods remove edges one by one with many forward passes. The claim here is a cheap automatic trace of the full chain. How it works is not in the abstract, so I cannot compare in detail."],
    ["Why does low self-repair show the path is the source?", "Repair needs material: other components must still receive the signal to rebuild the answer. If removing a set of components leaves nothing to rebuild from, that set carried the main decision signal."],
    ["What can I use it for?", "The abstract points to sparse manipulation: edit only the components on a path, for debugging or pruning. It reports no results for these uses."]
  ],
  gaps: "the tracing algorithm, the models and datasets, what a component is, and every number."
},

"154226": {
  plain: "Circuit finding in LLMs usually needs patching or a replacement model. This method, ACC++, asks a narrower question that one forward pass can answer: why does this attention head attend from this token to that token? The attention score is a product of the two residual vectors through the head's query-key matrix. A few low-dimensional pieces of each vector produce most of it. These pieces are the \"signals\", and following where they were written gives the circuit.",
  beats: [
    "The tower is an LLM on an indirect-object prompt: \"Mary\", \"John\", ..., \"John\", \"to\". The right answer is Mary, and the model outputs it. The gold arc is one attention head in an upper layer: at the last token \"to\" it attends back to \"Mary\". The question on the arc: why here? What in the two residual streams makes this pair match?",
    "Two mint nodes sit one layer below the head, one at \"Mary\" and one at \"to\", each labelled signal. A signal is the content of a small subspace of the residual stream at that token. The head's query-key matrix multiplies the signal at the reading token with the signal at the source token, and that gives the attention. The note on top: many signals can be described in one short sentence.",
    "A second tower appears: the same task in another language, here a French toy prompt. The SAME HEAD attends from \"à\" to \"Marie\" and the answer is right again. But the nodes are blue, labelled other signals: what the head receives is different. Components are reused across languages, the signals often are not.",
    "Inside the frame: indirect object identification, in four languages. Outside: other tasks, and what the MLPs between the heads compute. The method explains attention, not MLPs."
  ],
  parts: [
    ["TOY EXAMPLE", "A short IOI-style prompt: two names, one repeated, and the model must output the other. The standard test task from GPT-2 circuit work.", 0],
    ["why here?", "One attention edge: one head, reading at \"to\", looking at \"Mary\". The method explains single edges like this one.", 0],
    ["signal", "The part of a token's residual vector, in a low-dimensional subspace, that causes the attention on this token pair. Computed, not trained.", 1],
    ["two signals", "An attention edge needs a pair: one signal on the reading side (query) and one on the source side (key).", 1],
    ["MANY SIGNALS HAVE A SHORT DESCRIPTION", "The interpretability claim: a large share of signals get a natural-language label. How they are labelled is not in the abstract.", 1],
    ["TOY · LANGUAGE 2", "The same task translated. The paper has a four-language case study; the abstract does not name the languages.", 2],
    ["other signals", "Same head, same job, but the subspace contents that trigger it differ by language.", 2],
    ["SAME HEAD", "The component is shared between languages. Distances between circuits follow how related the languages are.", 2]
  ],
  asks: [
    ["How can it work without patching?", "The score before softmax is bilinear: reading vector times the QK matrix times source vector. Split the matrix with an SVD and the score becomes a sum of terms, each a pair of directions. A few terms dominate. This is my reading of how signals are found."],
    ["How is a signal different from an SAE feature?", "An SAE feature is learned from all activations and is independent of any head. A signal is defined by one head on one prompt: the part of the residual stream that this head's matrix reacts to. Nothing is trained."],
    ["What did they learn about IOI?", "Circuits for single prompts fall into clear clusters. Between clusters the heads receive different signals, so there are several mechanisms for finding the indirect object, depending on prompt structure."]
  ],
  gaps: "the models, the four languages, how signals get their descriptions, and how layer norm and MLPs are handled."
},

"154446": {
  plain: "LoRA is normally attached to every layer in the same way. This paper first uses interpretability tools to see where a trained LoRA really changes the computation: in few layers and components, and which ones depends on the task. Then it makes a recipe from that, Adaptive-LoRA: before fine-tuning, run path patching on a small calibration set to score the layers, and attach LoRA only to the best ones.",
  beats: [
    "The tower is Qwen2.5-1.5B. Ten layers are drawn, the real model has more. Each gold box is a LoRA adapter on one layer: a low-rank update added to that layer's weights. This is the standard setup: one adapter on every layer, all treated the same.",
    "Bars appear next to the layers: a patching score per layer, first for TASK A. A long mint bar means the layer matters for this task. The LoRA boxes at short bars turn red and disappear. Then the header switches to TASK B and the long bars sit at other layers. The important layers are few and they change with the task. All bar lengths are toy values.",
    "The two numbers from the abstract. With LoRA on only 30% of the layers, Adaptive-LoRA beats LoRA on all layers. Counted per trained parameter this is a 3.5 times improvement.",
    "Inside the frame: one model and 11 reasoning tasks. Outside: larger models and tasks that are not reasoning. Each new task needs its own calibration run."
  ],
  parts: [
    ["QWEN2.5-1.5B · 10 LAYERS DRAWN", "The only model tested, an open LLM with 1.5B parameters. The slabs stand for its transformer layers.", 0],
    ["LoRA", "One low-rank adapter: two small trainable matrices whose product is added to a frozen weight matrix of that layer.", 0],
    ["TOY VALUES · PATCHING SCORE PER LAYER", "Importance of each layer for one task, measured by path patching on calibration examples. The values shown are invented.", 1],
    ["TASK A / TASK B", "Two of the 11 reasoning tasks. The abstract says the important layers overlap little between tasks.", 1],
    ["3.5×", "Improvement in parameter efficiency over full-layer LoRA, as stated in the abstract.", 2],
    ["30%", "Share of layers that get an adapter in Adaptive-LoRA.", 2]
  ],
  asks: [
    ["How does path patching score a layer?", "In general: run a clean and a corrupted input, copy the activation along one path from one run into the other, and measure the change in the output. Here it is done per layer on a few task examples. What exactly is patched is not in the abstract."],
    ["Is this interpretability or an efficiency trick?", "Both. The finding is that LoRA's effect is sparse and depends on the task. The trick is to use a causal test to choose layers before training, so no search over layer subsets is needed."],
    ["How is it different from adaptive-rank LoRA?", "Methods like AdaLoRA change the rank of each adapter during training, based on learned importance. Here whole layers are chosen once, before training, from a patching measurement."]
  ],
  gaps: "what is patched and against which corrupted input, the calibration set size, the LoRA rank, and per-task scores."
},

"156762": {
  plain: "You run circuit discovery under two input conditions and get two different subgraphs. The usual reading is: two mechanisms. This paper tests that reading. The task is fixed (copy a literal token sequence) and only one thing varies: how frequent the tokens were in the pretraining data. The circuits look different per frequency band, but functional tests show the same computation. The authors call this phantom specialization.",
  beats: [
    "Two copies of the same graph. Nodes are components of one model, such as heads and MLPs, and lines are the edges between them. Left, in blue: the circuit that discovery returns when the copied tokens are rare. Right, in violet: the circuit for frequent tokens. They overlap but look different. The gold question in the middle: two mechanisms?",
    "Two tests. First, transfer: the edges found on one band are used to run the task on the other band. Second, the gold balls: causal interchange. An activation from a rare-token run is put into a frequent-token run, and the other way round. The label says OUTPUT UNCHANGED. So the internal representations of the two bands are interchangeable.",
    "Mint marks the core: the part that the circuits of most bands share. It is the same in both graphs. Running the core alone recovers at least 99% of circuit performance, in the models above 70M. The extra edges that made the circuits look specialised are not needed.",
    "Inside the frame: 75 circuits from five Pythia models, on copying and on subject-verb agreement. Outside: specialization by token position, or by features inside one component. The authors say they did not test these."
  ],
  parts: [
    ["TOY EXAMPLE · SAME MODEL, SAME TASK", "One model's computational graph, drawn twice. Only the frequency band of the input tokens differs between left and right.", 0],
    ["found on rare tokens", "The subgraph a discovery method returns for the copying task when tokens come from a low-frequency band of the pretraining data.", 0],
    ["found on frequent tokens", "The same for a high-frequency band. There are four bands plus a control sampled by natural token frequency.", 0],
    ["TWO MECHANISMS?", "The inference under test: different structure means different computation.", 0],
    ["swap activation", "Causal interchange intervention: replace a component's activation with the one it has on an input from another band.", 1],
    ["OUTPUT UNCHANGED", "After the swap the model still solves the task. The swapped activations carry the same information.", 1],
    ["≥99%", "Share of circuit performance recovered by the shared core alone, in models larger than 70M.", 2]
  ],
  asks: [
    ["Why does discovery return different subgraphs then?", "A model has redundant routes, and many edge sets are sufficient for the task. The method returns one of them. Even repeated runs inside the same band differ. The paper says methods sample from an equivalence class of valid subgraphs."],
    ["What is source-level against edge-level evaluation?", "My reading: source-level keeps whole components with all their outgoing edges, edge-level keeps only the listed edges. The first is generous and inflates faithfulness. The second shows that many edge sets do the same job."],
    ["What do I do with this?", "Before you claim two mechanisms from two circuits, run each circuit on the other condition and swap activations between conditions. If both work, you have one mechanism found twice."]
  ],
  gaps: "which discovery method was used, how the bands are cut, and the numbers for the 70M model."
},

"148511": {
  plain: "This is an EEG classifier, not LLM interpretability, and mostly an architecture paper. The problem: EEG differs strongly between people, so models are usually trained per person. LAtte is one model for all subjects. It computes in hyperbolic space, not the usual flat space, splits each signal into a learned baseline and a deviation from it, and adds a small LoRA module per subject.",
  beats: [
    "Left: a head and five traces, the EEG of one subject. The arrow is an encoder that turns each recording into an embedding. Right: the disc holds those embeddings, one dot per recording. Violet dots are subject 1, blue dots subject 2. They form two groups by person, not by what the person was doing. This is a sketch of why a model trained on one person fails on the next.",
    "The gold box on the traces marks the deviation: the part of the signal that differs from a learned baseline. The model handles the two parts separately. The disc is now labelled hyperbolic space: a curved space in which distances stretch towards the edge, so there is much more room there than the drawing suggests. The dots regroup: class A on top, class B below, both colours mixed in each.",
    "The result in two lines. On the smaller datasets the joint model is better than earlier methods. On the larger datasets it is about equal. The abstract gives no accuracies.",
    "Inside the frame: five EEG datasets and three test settings. Leave-one-out means testing on a person never seen in training. Outside: how large the gain is, and recordings from other sources."
  ],
  parts: [
    ["EEG OF ONE SUBJECT", "Voltage traces from electrodes on one person's head. A subject is one participant in the dataset.", 0],
    ["subject 1 / subject 2", "Embeddings of recordings from two different people. In this sketch they separate by person.", 0],
    ["VIOLET: SUBJECT 1 · BLUE: SUBJECT 2", "The colour legend of the dots. It stays the same in all beats, so you can see the people mix.", 0],
    ["baseline", "A component the model learns to treat as the background signal. The abstract does not say how it is defined.", 1],
    ["deviation", "What remains after the baseline: the part assumed to carry the task, for example an imagined movement.", 1],
    ["HYPERBOLIC SPACE · MORE ROOM NEAR THE EDGE", "The space of the embeddings. The disc is a flat drawing of it; the rim is infinitely far from the centre.", 1],
    ["class A / class B", "The labels to predict. After the change the embeddings group by class and not by person.", 1],
    ["SMALL DATASETS: BETTER", "Consistent improvement over the state of the art on the smaller of the five datasets. On larger ones: no loss.", 2]
  ],
  asks: [
    ["Why hyperbolic space?", "There the area of a circle grows exponentially with its radius, like the number of nodes in a tree grows with depth. So tree-like data fits in few dimensions. My reading: EEG varies in a hierarchy of subject, session and trial. The abstract does not argue it."],
    ["What is Lorentz attention?", "The Lorentz model is one coordinate system for hyperbolic space: points on a curved sheet called a hyperboloid. Lorentz attention is attention with distances and averages computed in that geometry. A Lorentz boost is its version of a rotation."],
    ["How is this interpretability?", "Hardly. The only readable part is the explicit split into baseline and deviation. Nothing is probed or explained afterwards. It is in this set through the EEG topic."]
  ],
  gaps: "the five datasets, all accuracies, and whether the paper shows the by-person grouping that the film sketches."
},

"148625": {
  plain: "EEG again, and a foundation-model paper, not interpretability in your sense. Existing EEG foundation models look at windows of a few seconds. A neurologist reads the whole session and the patient's file. CLEF is a transformer that takes a full session as tokens and is trained in a CLIP-like way: the embedding of a session is pulled towards the embedding of its neurologist report and of the patient's health-record data.",
  beats: [
    "A head and five traces: one full EEG session, time runs left to right. The small violet box is what earlier models see: one short window. A slow change over the session, or an event that happens once, is outside their view.",
    "The mint box covers everything: CLEF reads the whole session. To make that feasible, the signal is turned into a spectrogram, which shows how much power each frequency has over time, and cut into tokens. The gold arc goes to a report written by a neurologist. Contrastive alignment works as in CLIP: a session and its own report should get similar embeddings, a session and other reports different ones.",
    "The bars are mean AUROC over 234 clinical tasks. AUROC is the chance that a random positive case gets a higher score than a random negative one: one half is guessing, 1 is perfect. Prior EEG models reach 0.65, CLEF 0.74. On the left: CLEF is ahead on 229 of the 234 tasks.",
    "Inside the frame: the size of the authors' new benchmark. Outside: benchmarks made by others, and use in real diagnosis. The abstract says results on an external cohort \"suggest\" transfer."
  ],
  parts: [
    ["ONE FULL EEG SESSION", "A complete clinical recording of one patient visit, many minutes long, with all its channels.", 0],
    ["prior models: one window", "Earlier EEG foundation models are built to decode short segments and have no access to clinical context.", 0],
    ["CLEF: the whole session", "The session as a sequence of 3D multitaper spectrogram tokens. Multitaper is a low-noise way to estimate a spectrum.", 1],
    ["TOY EXAMPLE · NEUROLOGIST REPORT", "Free text a doctor wrote after reading the EEG. The sentence shown is invented. It is training signal, not model output.", 1],
    ["contrastive alignment", "A CLIP-style loss between the EEG embedding and the embedding of the report or of structured health-record (EHR) data.", 1],
    ["MEAN AUROC · 234 CLINICAL TASKS", "Average score over the benchmark: disease phenotypes, medication exposures and EEG findings, each as a classification task.", 2],
    ["PRIOR EEG MODELS / CLEF", "Earlier foundation models against the new one: 0.65 against 0.74.", 2],
    ["AHEAD ON 229 OF 234 TASKS", "Number of tasks where CLEF scores higher than the prior models.", 2]
  ],
  asks: [
    ["How is this interpretability?", "It is not about internals. The one link: the embedding space is tied to clinical language, so a session embedding can be compared with text. The abstract has no probing and no feature analysis."],
    ["Is it the long context or the text that helps?", "Both, the abstract says. Pretraining with reconstruction only, no text, already beats earlier models. Alignment with reports and health records adds more. It gives no numbers for the split."],
    ["Can I trust the benchmark?", "It is new and built by the same authors: more than 260k sessions from over 108k patients. Large, but not independent. Held-out concepts and an outside cohort are reported as suggestive."]
  ],
  gaps: "model size, tokens per session, how tasks are scored (probe or fine-tune), and which prior models are compared."
},

"150120": {
  plain: "This is probing on a time-series foundation model, not an LLM. TOTO is a transformer that forecasts metrics from server monitoring, such as CPU load or request counts. The field calls this observability or telemetry. The paper probes its hidden states for operational concepts and, more important, runs strict controls and interventions. The main result: what a linear probe can read and what the forecast depends on are different things, in both directions.",
  beats: [
    "Left: three telemetry series, the history the model sees. Middle: TOTO. Slabs are layers, columns are time steps up to now, t. Right: the violet line is the known past, and after the dashed \"now\" line the mint line is the forecast. The mint node is a hidden state with a linear probe on it. The probe predicts \"bursts ahead\": whether the coming values will be spiky. The check mark says it works.",
    "The gold ball is a push: the hidden state is moved along the probe direction, as in steering. If the model used this direction, the forecast should become more or less spiky. It does not react: UNCHANGED. As controls the authors push along random directions of matched size, and they test edits that keep the state inside the range of real activations.",
    "Now another direction, in pink, that probes can read only weakly. A push along it, far outside the normal range (off-manifold), wrecks the forecast: the red line. The gold line at the bottom is the takeaway: decodable is not the same as used by the forecast.",
    "Inside the frame: TOTO on the BOOM benchmark, with a replication on a second model, MOMENT-base. Outside: other forecasting models and non-linear readouts. The abstract gives no probe accuracies."
  ],
  parts: [
    ["TELEMETRY HISTORY", "Past values of monitoring metrics from servers and services. The input of the forecaster. The data come from the BOOM benchmark.", 0],
    ["TOTO · FORECASTING MODEL", "A time-series foundation model, used zero-shot: it gets a history and outputs the continuation, with no training on that series.", 0],
    ["probe: bursts ahead ✓", "A linear probe on a hidden state that predicts future burstiness. Highly decodable, the abstract says.", 0],
    ["push", "An intervention: add a multiple of a direction to the hidden state and let the model continue from there.", 1],
    ["UNCHANGED", "The forecast after pushing along the burstiness direction. The concept is readable but inert.", 1],
    ["weakly decodable direction", "A direction for a concept that probes read poorly. It was still tested with the same push.", 2],
    ["BROKEN", "The forecast after that push off-manifold. A direction can do damage without encoding a readable concept.", 2],
    ["DECODABLE ≠ USED BY THE FORECAST", "The two-way dissociation: readable but unused, and barely readable but disruptive.", 2]
  ],
  asks: [
    ["What are the four baselines of the protocol?", "Raw-feature: probe simple input statistics, to see if the model is needed. Shuffled-label: can the probe fit noise? Randomized-backbone: same network with random weights, to test pretraining. And a supervised FNO trained on raw windows as a strong reference."],
    ["Which concepts pass all controls?", "Three structural ones: cadence bucket (how often the metric is sampled), metric type, and domain. They are linearly decodable, sit in specific layers, depend on pretraining, and show up in MOMENT-base too."],
    ["What does this mean for LLM work?", "The warning you know, with a clean example: probe accuracy is not causal use. And the reverse case: an off-manifold push can break outputs along almost any direction, so a big steering effect is not proof of a concept either."]
  ],
  gaps: "probe accuracies, the layers, how burstiness is defined, and how the on-manifold edits are built."
},

"150685": {
  plain: "EEG again. This is interpretability by design, not analysis afterwards. On top of a frozen EEG foundation model sits a diagnosis head. Normally the head reads the whole hidden state and you explain it later with attribution maps. Here the head must first select evidence (time windows, channels), turn each piece into a small Gaussian over one latent variable, fuse them, and classify from that latent only. So the explanation is the computation itself.",
  beats: [
    "EEG traces go into a box called hidden state, marked UNCONSTRAINED. This is the ordinary head: it may use anything in the backbone's output. Out comes \"seizure: yes\", a toy example. You cannot tell which part of the signal the answer rests on.",
    "The new head. The gold box on the traces is the selected evidence: a stretch of time on some channels, chosen by learned gates. The two violet bell curves are experts. One summarises the selected time windows, one the selected channels. Each outputs a Gaussian over the same latent variable z: a guess with its uncertainty. The narrow mint bell is the fusion of both. The classifier sees only z.",
    "The audit. The selected evidence is deleted from the input (red box). The expert curves go flat, which means uncertain. The fused curve goes flat and pink, and the output becomes \"seizure: unsure\". So the model really relied on what it had marked. On such tests the head is more faithful than post-hoc explanation methods.",
    "Inside the frame: six diagnostic tasks on frozen backbones. Outside: how much accuracy the bottleneck costs, and whether doctors agree that the selected evidence is the right evidence. The abstract has no numbers."
  ],
  parts: [
    ["EEG", "The input recording: one voltage trace per electrode. A frozen pretrained EEG backbone encodes it before the head.", 0],
    ["hidden state / UNCONSTRAINED", "The standard design: the classifier reads the backbone's full representation, with no limit on what it uses.", 0],
    ["seizure: yes", "A toy diagnosis. The six real tasks include seizure detection, abnormality detection and depression screening.", 0],
    ["selected evidence", "The time windows and channels that the head's gates let through. Everything else is blocked from the classifier.", 1],
    ["expert: time windows / expert: channels", "Small networks that map one evidence summary to a Gaussian over the shared latent z: a mean and a variance.", 1],
    ["tempered product → latent z", "Fusion: multiply the experts' Gaussians, each raised to a power below 1. The result is again a Gaussian, in closed form.", 1],
    ["evidence deleted", "A deletion test: remove what the model marked as evidence and check that the prediction changes.", 2],
    ["MORE FAITHFUL THAN POST-HOC EXPLANATIONS", "On insertion-deletion and gate-causality tests the built-in selection beats attribution methods applied afterwards.", 2]
  ],
  asks: [
    ["What is a product of experts, and why tempered?", "Multiply the experts' Gaussians and you get a sharper Gaussian: their certainties add up. If two experts saw correlated evidence, it is counted twice and the result is overconfident. Tempering weakens each expert before multiplying."],
    ["What does the information bottleneck add?", "A penalty on the KL divergence between the posterior over z and a prior, as in a VAE. It limits how many bits about the input can pass through z, so only what the diagnosis needs gets through."],
    ["How is this different from a saliency map?", "A saliency map explains a head that was free to use everything, and the map can be wrong. Here unselected input cannot reach the classifier, by construction. The frozen backbone below stays a black box."]
  ],
  gaps: "whether evidence is selected on the raw signal or on backbone features, which backbones, and all accuracy and faithfulness numbers."
}

});

RUSH.context({

"150909": {
  plain: "SAEs used the way you use them, but on EEG foundation models, not LLMs. Three EEG transformers (SleepFM, REVE, LaBraM) turn a recording into embeddings, and a TopK SAE is trained on those. Its latents are matched to four clinical labels: abnormality, age, sex, medication. Then the authors steer: change the latents of one concept and measure with probes whether only that concept moves. Often it does not. Age and pathology are tied together.",
  beats: [
    "Left: EEG traces. They pass through a frozen EEG foundation model, which is not drawn, and come out as an embedding: the bright beam. The prism is a TopK SAE trained on such embeddings. Four latents on the right carry names of clinical concepts: they fire for abnormal recordings, for older patients, and so on. The film draws one latent per concept; the paper works with sets of features.",
    "The abnormality latent is turned down: gold, with a down arrow. The edited latents are decoded back to an embedding. A second tool, the spectral decoder, turns that embedding into the chart. Left to right is frequency, up is amplitude. Violet is before, mint is after steering. The slow-wave part on the left shrinks and a bump returns in the alpha band. A doctor would call that a more normal EEG. The curves are schematic.",
    "Now the age latent is suppressed: the red cross. The abnormality latent turns pink, \"also corrupted\". You only touched age, but a probe for abnormality on the edited embedding gets worse too. That is entanglement. The line at the bottom lists the three regimes the paper finds for concepts.",
    "Inside the frame: three EEG models and four concept types. Outside: other clinical concepts, and what such edits do to real diagnoses. Some edits collapse the whole model. The abstract gives no numbers."
  ],
  parts: [
    ["model embedding", "Output of an EEG foundation model for one piece of recording. The SAE input. Which layer or pooling is used is not in the abstract.", 0],
    ["TopK SAE", "An SAE that keeps only the k largest latents. One procedure for choosing its settings is reused for all three models.", 0],
    ["abnormality · age · sex · medication", "The clinical taxonomy. SAE features are grounded by checking which of these labels of the recording they follow.", 0],
    ["abnormality ↓", "Concept steering: the features tied to abnormality are scaled down, then decoded back into the model's embedding space.", 1],
    ["VIOLET: BEFORE · MINT: STEERED", "Amplitude spectrum from the spectral decoder, a map from embeddings to how strong each frequency is. Before and after the edit.", 1],
    ["alpha returns", "The alpha rhythm, around ten waves per second, is typical for a healthy resting brain. The edit brings it back and reduces slow waves.", 1],
    ["age suppressed", "The second experiment: remove the age features and watch what happens to the other concepts.", 2],
    ["3 REGIMES: STEERABLE · ENTANGLED · NOT ENCODED", "Steerable: only the target moves. Entangled: other concepts move too. Not encoded: no features to steer.", 2]
  ],
  asks: [
    ["How is steering selectivity measured?", "With probes on the embedding, one per concept. Steer concept A harder and harder and track the probe for A and the probes for the others. The \"target vs. off-target probe area\" compares those curves. The formula is not in the abstract."],
    ["Why are age and pathology entangled?", "In patients they go together: older people more often have abnormal EEGs, and both show up as slowing. A model trained on such data has little reason to separate them. This is my reading; the abstract only reports the confound."],
    ["What is a wrecking-ball intervention?", "The paper's name for a steering edit that destroys performance on everything, not only on the target concept. It tells you the edit pushed the embedding out of its normal range."]
  ],
  gaps: "which embeddings the SAE reads, its size and k, how features are assigned to concepts, and all numbers."
},

"151607": {
  plain: "This is neuroscience. No LLM, and no artificial network is being interpreted: the object is a real brain. Recorded together: the activity of many neurons and the animal's behaviour. SSLD is a latent-variable model with one latent space that must explain both, plus private latents for what only one of them shows. The dynamics in the shared space may switch between a few regimes, and these regimes turn out to match the phases of the experiment.",
  beats: [
    "Top: four traces of NEURAL ACTIVITY. Each line is one neuron or recording channel over time. Bottom: two traces of BEHAVIOUR measured at the same moments, for example hand position. The question: which part of the brain signal goes with the behaviour, and which part is the brain doing something else?",
    "Both signals feed a box, the SHARED LATENT SPACE. Each moment in time is one point there, and over time the point draws a path. The model also learns the rule that moves the point. It has several rules and switches between them. The path is coloured by the rule in force: state 1 is the blue spiral, state 2 the mint arc, state 3 the violet spiral. The strip below holds the private latents.",
    "Coloured bands now lie over the recordings: epoch 1, 2 and 3. These are the phases of the experiment as the experimenter defined them, for example waiting, moving, holding. Their colours match the states on the right. The model was not given the epochs. It found the switch points from the data.",
    "Inside the frame: four datasets, from monkey motor cortex to imaging of mouse cortex, plus a simulation. Outside: how to choose the number of states, and human recordings. The abstract has no numbers."
  ],
  parts: [
    ["NEURAL ACTIVITY", "Recordings from many neurons at once: electrode arrays in monkey cortex, or widefield calcium imaging in mice, where active cortex glows.", 0],
    ["BEHAVIOUR", "Variables measured with the neural data, such as arm movement during reaching. The second input of the model.", 0],
    ["SHARED LATENT SPACE", "A low-dimensional code that must reconstruct both the neural activity and the behaviour. Drawn as a 2D box.", 1],
    ["state 1 / state 2 / state 3", "Discrete dynamical regimes. In each state a different recurrent network moves the latent point. A hidden switch picks the state.", 1],
    ["private latents: activity not tied to behaviour", "Extra latents that explain one modality only. They catch neural variability that does not show in behaviour.", 1],
    ["STATES MATCH EPOCHS", "The result: the times when the model switches state line up with the experimentally defined phases, the epoch bands.", 2]
  ],
  asks: [
    ["How is this interpretability?", "It is an interpretable model of data, not an interpretation of a trained network. The readable parts are the discrete states with their timing, and the split into shared and private."],
    ["What are switching dynamics?", "A dynamical system with several update rules and a discrete variable that says which one applies now. Like a gearbox: the same car follows different rules in each gear. Here each rule is a small non-linear recurrent network."],
    ["How does this relate to what I know?", "The shared and private split is the idea behind crosscoders in model diffing: two views, one common code, and codes exclusive to each view. Here the two views are brain and behaviour."]
  ],
  gaps: "the number of states and latent dimensions, how states are scored against epochs, and comparisons with other models."
},

"151712": {
  plain: "Brain data, with an LLM as a tool. A person in an fMRI scanner listens to stories. An encoding model predicts each voxel's response from LLM activations of the words heard, normally with ridge regression on thousands of dense features that nobody can read. Here an SAE on the LLM features has two jobs at once: rebuild the features, and predict the brain responses of several subjects from its latents. Each latent, called an atom, then has a meaning and a brain map.",
  beats: [
    "Top left: the story text the subject hears. The arrow down leads to a flickering grid: an LLM has turned the words into a dense feature vector. Right: two brains, SUBJECT 1 and SUBJECT 2. The long arrow is the standard encoding model: a linear map from the features to every voxel, the 3D pixels of the scan. That means thousands of weights per voxel, over correlated features.",
    "A sparse layer now sits between features and brains: 50 dots, the atoms. For one scan only 5 of them are active, in mint. From each active atom thin lines run to spots on the brains: its brain map, the voxels whose response it predicts, learned per subject. The atoms are the same for all subjects, so the match between subjects is built in.",
    "The number: with 5 active atoms out of 50 the model keeps 88% of the brain-prediction performance of ridge regression on all dense features. So most of what the dense model predicts goes through a code you can list on one page.",
    "Inside the frame: fMRI during story listening, 50 atoms, 5 active. Outside: other tasks and recording methods, and whether an atom plays a causal role. The model is correlational."
  ],
  parts: [
    ["TOY EXAMPLE · STORY HEARD", "A made-up line from a story like those played to the subject. Naturalistic means normal stories, not single test words.", 0],
    ["LANGUAGE-MODEL FEATURES · DENSE", "Hidden activations of an LLM for the words in each scan interval. Which LLM and layer is not in the abstract.", 0],
    ["SUBJECT 1 / SUBJECT 2", "Two of the people scanned. Each has an own map from atoms to voxels. The number of subjects is not given.", 0],
    ["thousands of weights per voxel", "The usual ridge model. Many different weight vectors predict equally well, so single weights cannot be interpreted.", 0],
    ["50 ATOMS · 5 ACTIVE PER SCAN", "The SAE latents: 50 in total, top 5 kept for each scan (one fMRI volume, called a TR, taken every second or two).", 1],
    ["each atom: a meaning + a brain map", "Meaning: the story passages where the atom is active. Brain map: its decoder weights onto each subject's voxels.", 1],
    ["88%", "Share of the dense ridge model's brain-prediction performance that the 50-atom model retains.", 2]
  ],
  asks: [
    ["How is this different from an SAE followed by ridge?", "In the two-stage version the SAE only cares about rebuilding LLM features, and the brain regression comes after. Joint training selects atoms that are also useful for the brain. The abstract reports the best trade-off for the joint model."],
    ["What does \"non-identifiable\" mean here?", "With thousands of correlated features, very different weight vectors give the same prediction. So \"this voxel likes feature 812\" is not a stable statement. Fifty sparse atoms leave much less freedom."],
    ["How do I know the brain maps are real?", "The abstract gives three checks: the maps repeat across subjects, they line up with known cortical networks (the Yeo 7 atlas, Neurosynth), and the atoms transfer to held-out subjects better than ridge when data is scarce."]
  ],
  gaps: "which LLM and layer, the dataset and number of subjects, and how atoms get their semantic labels."
},

"151844": {
  plain: "Neuroscience again: the network here is a population of real neurons, recorded while an animal sees stimuli and moves. The model is a generative autoencoder whose latent space is cut into labelled blocks, one per known variable (stimulus, behaviour), plus a residual block for everything else. It answers a counterfactual: take this recorded trial, change only the stimulus, keep all the rest. How would the neurons have responded?",
  beats: [
    "Five traces: RECORDED NEURONS, the activity of five neurons in one trial. The arrow says what is mixed in such a recording: the effect of the stimulus, the effect of the behaviour, and the rest, such as attention, drift and noise.",
    "The recording is encoded into three slots. Each is a bar with a knob: the value of that latent. Top: stimulus latent. Middle: behaviour latent. Bottom: residual, the variability no label explains. The lines on the right are the decoder: it turns the three slots back into neural activity.",
    "The stimulus knob is moved, in gold: \"edit this one only\". The other two slots stay as they were. Decoding gives the COUNTERFACTUAL RESPONSE on the right. Two of the five traces are marked changed: the neurons that respond to the stimulus. The others are the same as recorded, with their trial-specific wiggles, because the residual was kept.",
    "Inside the frame: simulated and real recordings. Outside: how exact the counterfactuals are, and variables that were never labelled. On real data the true counterfactual cannot be observed."
  ],
  parts: [
    ["RECORDED NEURONS", "The source response: activity of a neural population in one trial. The starting point of every edit.", 0],
    ["stimulus + behaviour + rest", "The three kinds of influence mixed in the recording. Labels exist for the first two only.", 0],
    ["stimulus latent / behaviour latent", "Label-specific blocks of the latent space. Each is tied to one observed variable during training.", 1],
    ["residual · unlabelled variability", "A block with no label. It keeps what is particular to this trial, so the output stays close to the source.", 1],
    ["edit this one only", "The counterfactual edit: set one label block to the value for another stimulus and leave the rest.", 2],
    ["COUNTERFACTUAL RESPONSE", "Decoder output after the edit: the model's prediction of the activity under the other stimulus.", 2],
    ["changed", "Neurons whose predicted activity differs after the edit. These should be the stimulus-tuned cells.", 2],
    ["OTHER NEURONS: SAME AS RECORDED", "The claim of selectivity: content not related to the edited label is preserved.", 2]
  ],
  asks: [
    ["How is this different from activation patching?", "In patching you swap an activation in a network you can run again. You cannot rerun a brain. So a model of the data stands in: swap a latent block and decode. The result is a prediction, as good as the model."],
    ["Why is the residual block needed?", "Without it the decoder could only output the average response for a combination of labels. The residual carries what is special about this trial, so the counterfactual is an edit of the source and not a new sample."],
    ["What is the attribution part?", "Feature attribution is run on the model to find which neurons matter for each label block. With disentangled blocks, known functional cell types are recovered better, in synthetic and in real data."]
  ],
  gaps: "the datasets, how leakage between blocks is prevented, and how counterfactuals are checked on real data."
},

"151889": {
  plain: "This is brain decoding, not interpretability: an EEG encoder trained with a CLIP-style loss. A person looks at an image while EEG is recorded. The encoder maps the EEG to a vector in the space of a pretrained vision model. To classify, that vector is compared with the embeddings of 200 candidate images and the nearest wins. New is the encoder: it reads the EEG in three ways (time, frequency, electrode layout) and fuses them.",
  beats: [
    "Left: a head and EEG traces, recorded while the person views one image. Right: a grid that stands for 200 candidate images; 18 squares are drawn. The gold question mark: which of them was the person looking at?",
    "Three boxes, three views of the same EEG. OVER TIME: how the signal develops after the image appears. BY FREQUENCY: how much power each frequency band has. ELECTRODE GRAPH: electrodes as nodes, with learned links between those that act together. The three outputs merge in the mint ball, the fused embedding. Its arrow lands on one square: the candidate whose image embedding is closest.",
    "The bars are top-1 accuracy among 200 candidates, where guessing gives 0.5%. SAME SUBJECT, trained and tested on the same person: 54.8%. NEW SESSION, same person on another day: 40.8%. NEW SUBJECT, a person never seen in training: 15.3%.",
    "Inside the frame: one benchmark, THINGS-EEG. Outside: other EEG-image datasets, and which of the three views brings the gain."
  ],
  parts: [
    ["EEG WHILE VIEWING AN IMAGE", "A short EEG segment recorded right after an image is shown. One training example is such a segment plus its image.", 0],
    ["200 CANDIDATE IMAGES", "The test set of the benchmark: 200 classes not used in training. Their embeddings come from a pretrained vision model.", 0],
    ["OVER TIME", "The temporal view: a state-space model that follows the signal through time, conditioned on the input.", 1],
    ["BY FREQUENCY", "The spectral view: a decomposition with learnable wavelets, short wave shapes that measure power at a frequency and time.", 1],
    ["ELECTRODE GRAPH", "The spatial view: a graph network over electrodes, with attention setting how strongly two electrodes are linked.", 1],
    ["fused embedding", "The three views combined into one vector, trained contrastively to match the embedding of the viewed image.", 1],
    ["TOP-1 · 200-WAY · CHANCE 0.5%", "Share of trials where the true image is the single nearest candidate. One in 200 by luck.", 2],
    ["SAME SUBJECT / NEW SESSION / NEW SUBJECT", "Three test settings, from easiest to hardest: 54.8%, 40.8% and 15.3% top-1.", 2]
  ],
  asks: [
    ["What does zero-shot mean here?", "The 200 test classes never appear in training. It works because the EEG is mapped into the vision model's embedding space, where every new image has an embedding too. The same trick as zero-shot CLIP."],
    ["How is this interpretability?", "It is not. The title asks what the brain sees, but the abstract reports decoding accuracy only. The three views are a design choice. No analysis says which view holds which information."],
    ["Why does a new subject cost so much accuracy?", "EEG depends on skull, brain folding and electrode placement, all different per person. The same input image gives a different signal in each head. 15.3% is still far above the 0.5% chance level."]
  ],
  gaps: "which vision model provides the image embeddings, the number of subjects, and an ablation of the three views."
},

"153319": {
  plain: "EEG foundation models again: a training method, not an analysis of internals. Such a model learns by reconstructing masked pieces of waveform, and nothing links its representations to the quantities doctors use. Neuro-KE computes those classic quantities, such as band power, from the raw signal by formula, with no human labels. It feeds them back as supervision in three forms: a number to predict, a text phrase to align with, and a question with its answer.",
  beats: [
    "EEG traces with a gold box and the tag \"meaning?\". In text a token is a word and has a meaning. In EEG a token is a slice of voltage. The label under the traces says it: no token meanings. A model can rebuild the waveform and still not represent what matters physiologically.",
    "The gold box in the middle is one EEG descriptor, here alpha band power, computed from the marked stretch by a formula. Three lines fan out to three cards. Card 1 makes it a number to predict, used in masked pretraining. Card 2 makes it a text anchor, a phrase for EEG-text alignment. Card 3 makes it a question and answer, for an EEG language model. One descriptor, three kinds of training target.",
    "A number appears beside each card. Pretraining with numeric targets: +2.60 points balanced accuracy, averaged over 12 datasets. Text anchors: +2.23 points over anchors made from class labels only. Generation: ROUGE-L F1 of 0.607 for the EEG language model.",
    "Inside the frame: three backbones, 12 datasets, three interfaces. Outside: the tasks where the method hurts, which the abstract mentions without listing, and descriptors beyond the classic set. No baseline is given for 0.607."
  ],
  parts: [
    ["RAW EEG · NO TOKEN MEANINGS", "The input of an EEG foundation model: voltage traces cut into patches. Unlike words, patches carry no agreed meaning.", 0],
    ["EEG descriptor", "A classic hand-defined quantity of an EEG segment, such as power in the alpha band. The example in the film is a toy.", 1],
    ["COMPUTED BY FORMULA · NO HUMAN LABELS", "Descriptors come from signal processing on the raw data. That makes them free supervision for any recording.", 1],
    ["1 · number to predict", "The descriptor value as a regression target next to masked reconstruction. Interface: self-supervised pretraining.", 1],
    ["2 · text anchor", "The descriptor's state written as a phrase, used as the text side in contrastive EEG-text training.", 1],
    ["3 · instruction answer", "A question about the descriptor with the computed answer, used to train an LLM that takes EEG as input (EEG-MLLM).", 1],
    ["+2.60", "Gain in balanced accuracy (BAcc: the mean of per-class recall) over reconstruction-only pretraining. 12 datasets, three backbones.", 2],
    ["0.607", "ROUGE-L F1 of generated answers: word-sequence overlap with the reference text. BERTScore F1 is 0.929.", 2]
  ],
  asks: [
    ["How does this relate to probing for band power?", "Probing asks afterwards whether band power can be read from the activations. This puts band power in as a training target, so it will be readable. Both use the classic feature catalog as ground truth."],
    ["Is predicting hand-made features not a step back?", "The descriptors are not the classifier. They are extra targets that shape the representation, and the model still learns from the raw signal. The gains are modest, between two and three points, with exceptions on some tasks."],
    ["How is this interpretability?", "Indirectly. Text anchors and question-answer pairs give you handles to inspect what the model encodes about a recording. No mechanism inside the model is analysed."]
  ],
  gaps: "which descriptors and backbones, the tasks where it hurts, and a baseline for the generation scores."
},

"153745": {
  plain: "Brain data and a vision model, no LLM. The usual recipe: show a person images in an fMRI scanner, pass the same images through a vision foundation model, and fit a linear map from its features to each voxel. It predicts well, but nobody can read the features. This paper puts a sparse layer of \"visual prototypes\" between features and brain. Each voxel is then described by weights over a few visual concepts with a known place in the image.",
  beats: [
    "Left: the IMAGE SHOWN to the subject, a toy grid with a blob at the top left and a bar at the bottom. Middle: a box, deep vision features, marked BLACK BOX. Right: the outline of a brain with one voxel marked in gold, a small cube of the fMRI scan in visual cortex. The arrows are the standard pipeline: image, features, predicted response of the voxel.",
    "The box is replaced by three small maps: prototype 1, 2 and 3. A prototype is a learned visual pattern, and its map shows where in this image it is present. Prototype 1 fires on the blob, prototype 2 on the bar, prototype 3 is silent. A line runs from each to the voxel: the linear weights. The thick mint line says this voxel responds mainly to prototype 1.",
    "On the image the blob region lights up: DRIVES THIS VOXEL. Weights and maps together tell you which part of the picture is behind the voxel's response. The note at the bottom is the test: synthesize images with more or less of one prototype and check that the response changes as the tuning predicts.",
    "Inside the frame: fMRI and features of a vision foundation model. Outside: how much prediction accuracy is lost through the sparse layer, and how many prototypes are needed. The abstract names no dataset."
  ],
  parts: [
    ["IMAGE SHOWN", "The stimulus the person sees in the scanner. Real studies use natural photos; the grid is a stand-in.", 0],
    ["deep vision features", "Activations of a pretrained vision foundation model for that image. Which model is not in the abstract.", 0],
    ["fMRI · VISUAL CORTEX VOXELS", "fMRI measures blood-oxygen changes in small cubes of brain, the voxels. Each voxel gets one response value per image.", 0],
    ["one voxel", "The unit to be explained. The model predicts its response and gives it a readable tuning.", 0],
    ["prototype 1 / fires here", "One visual concept of the sparse layer, with a spatial map of where it occurs in the image. Few are active per image.", 1],
    ["linear weights", "One weight per prototype and voxel. The weight vector of a voxel is its selectivity: which concepts drive it.", 1],
    ["DRIVES THIS VOXEL", "The image region found by combining the voxel's weights with the prototype maps.", 2],
    ["SYNTHESIZED IMAGES THEN TEST THE TUNING", "Controlled stimulus synthesis: generate images that turn single prototypes up or down, as an intervention on the input.", 2]
  ],
  asks: [
    ["Is a prototype the same as an SAE latent?", "It plays the same role: a sparse code over vision-model features that a person can look at. Whether it is learned with an SAE, by clustering or as a prototype network is not in the abstract."],
    ["What is voxel tuning in prototype space?", "Every voxel is a vector of weights over prototypes. Voxels with similar vectors prefer the same visual content. Colour the cortex by these vectors and areas for faces, places or bodies should appear as patches."],
    ["Are the synthesized images shown to people?", "The abstract says \"controlled stimulus synthesis to probe cortical selectivity\". I read this as tests on the model's predicted responses, not as new scans. It does not say."]
  ],
  gaps: "the vision model, the fMRI dataset and subjects, how prototypes are learned, and prediction accuracy against dense features."
}

});
