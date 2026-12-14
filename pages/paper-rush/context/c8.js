"use strict";
/* Group 8: the words beside the films of scenes/g8.js. See SCENES.md, "The words beside the film". */
RUSH.context({

"148963": {
  plain: "This is about graph neural networks (GNNs), not LLMs. A GNN classifies a graph, for example a molecule, by passing messages along edges for several layers. Afterwards you cannot read from the weights what it used. This paper replaces the message passing with one layer that is a closed formula. The formula has two learned parts, and those two parts are the explanation.",
  beats: [
    "The dots and lines are one input graph, for example a molecule: dots are nodes (atoms), lines are edges (bonds). Light runs along the edges: that is message passing in a normal GNN. On the right the GNN outputs class 1. The pink questions are what its weights do not answer.",
    "Same graph, new layer. The formula on top is the whole layer: R is a matrix that mixes the node features. Q holds one learned positive score q per node. Nodes with a mint glow have a large q: the output there follows the node's own features. Gold edges mark the nodes with a small q: their output is filled in from the neighbours.",
    "The chart is about the other learned part, the polynomial p. Left to right is graph frequency: left means a signal that is the same on connected nodes, right means neighbours differ. Up is how strongly the layer R lets that frequency through. Three possible shapes are drawn. The one the layer learns is what you read off. All three are drawings.",
    "Inside the frame: benchmarks where one label is predicted for a whole graph. Outside: tasks with one label per node. Also note the caption: the scores q come from a separate deep network, and that network is not transparent."
  ],
  parts: [
    ["INPUT GRAPH", "One example to classify. A made-up molecule shape, not from the paper.", 0],
    ["OPAQUE GNN", "A standard message-passing GNN. It gives a class but its weights do not name the nodes or edges it relied on.", 0],
    ["R = (p(L) + Q)⁻¹ Q", "The propagation matrix of the Tikhonov layer. Input features x go in, Rx comes out. L is the normalized graph Laplacian, built from the edges only.", 1],
    ["large q: the node's own features", "Q is a diagonal matrix of scores q, one per node, produced by a separate Q-network. Large q: the layer keeps this node's own input.", 1],
    ["small q: its neighbourhood", "Small q: the layer mostly ignores this node's own input and uses what the graph around it says.", 1],
    ["GRAPH FREQUENCY λ", "An eigenvalue of the Laplacian. Low: a pattern that changes slowly across edges. High: a pattern that flips between neighbours.", 2],
    ["homophily / heterophily", "Homophily: connected nodes tend to be alike, so low frequencies carry the signal. Heterophily: connected nodes tend to differ, so high frequencies do.", 2],
    ["band-pass", "A response that keeps only a middle range of frequencies.", 2]
  ],
  asks: [
    ["What is Tikhonov and why is it in the name?", "Tikhonov regularization is ridge regression: stay close to the data, but pay a penalty for a rough solution. Here the output Rx is the exact answer to such a problem on the graph: stay close to x where q is large, be smooth in the sense of p(L) elsewhere."],
    ["How is this different from a post-hoc explainer?", "A post-hoc explainer is a second method run on a trained black box, like attribution on an LLM. Here nothing is run afterwards. You print q and p from the trained layer, and the paper proves two different (q, p) pairs cannot give the same R."],
    ["Is the y axis the polynomial p itself?", "No. p is the penalty inside the formula. A large p at some frequency means R suppresses that frequency. The chart shows the resulting response of R, which is what homophily and heterophily refer to. This is my reading of the formula."]
  ],
  gaps: "which benchmarks and baselines, the degree of p, and how the faithfulness of the explanations was measured."
},

"151056": {
  plain: "This is about explaining graph neural networks (GNNs), not LLMs. A GNN explainer looks for the small subgraph that the prediction depends on, like attribution but for edges. Most explainers train an edge mask to keep the mutual information with the predicted label high, and that training gets stuck. This paper swaps the training signal: keep the subgraph whose embedding vector is longest.",
  beats: [
    "Left: the input graph. First the tail is selected as subgraph A, then the hexagon as subgraph B. Each one is fed alone to the trained GNN. The GNN pools its node states into one vector, the graph embedding h. The two arrows on the right are these vectors. B, the part the GNN relies on, gives the longer arrow.",
    "Now the explainer is trained. The gold selection is the edge mask early in training, and the arrow is the embedding of the masked graph. The mask is updated to make the arrow longer. At the end the mask sits on the hexagon and the arrow is long again.",
    "The chart compares the two training signals. Left to right: different settings of the mask. Up: the value of the objective. The pink line (mutual information) is bumpy, so gradient steps get stuck in small peaks. The mint line (the norm) rises smoothly. The curves are drawings. The 6 is the number of datasets.",
    "Inside the frame: six benchmark datasets. Outside: a GNN where a long embedding does not mean \"used\". The abstract says subgraphs with used features tend to give larger norms. That is a tendency they observed, not a law."
  ],
  parts: [
    ["INPUT GRAPH", "One graph the trained GNN has classified. The shape is made up.", 0],
    ["subgraph A / subgraph B", "Two candidate explanations: a set of nodes with the edges between them. B is the one the GNN's prediction depends on in this toy picture.", 0],
    ["GRAPH EMBEDDING  h", "The vector the GNN produces for a whole graph, after pooling all node states and before the classifier. Here computed for a subgraph alone.", 0],
    ["‖h‖ small / ‖h‖ large", "The ℓ2 norm (length) of that vector. The paper's observation: subgraphs holding features the GNN uses give a larger norm.", 0],
    ["mask, step 1 / mask, converged", "The edge mask is the explanation being learned: a weight per edge saying keep or drop. NORMA has a small network that outputs it.", 1],
    ["mutual info", "The usual objective (GNNExplainer, PGExplainer): pick the subgraph that keeps the most information about the predicted label.", 2],
    ["ℓ2 norm", "NORMA's objective: the length of the embedding of the masked graph.", 2]
  ],
  asks: [
    ["Why would a longer vector mean \"important\"?", "The abstract's reason: the GNN's weight matrices amplify some directions of the input and shrink others. Features the model uses line up with the amplified directions, so they come out long. Unused structure lands in the shrunk directions."],
    ["How does this relate to what I do with LLMs?", "It is the same idea as using the activation norm as a cheap signal for \"something relevant is here\". No label and no output probability is needed, only one forward pass to the embedding."],
    ["Can the mask cheat by keeping every edge?", "A bigger subgraph would also give a large norm. Explainers normally add a size limit or a sparsity penalty to the mask. The abstract does not say how NORMA handles this."]
  ],
  gaps: "the size constraint on the mask, which GNN layer h is taken from, the six datasets, and any numbers."
},

"151859": {
  plain: "This is about graph neural networks, not LLM internals. A concept bottleneck model first detects human-readable concepts and then predicts the class from the concepts only. Here the concepts are motifs: small patterns in a graph such as a ring. The paper makes the class a weighted rule over motifs. It also uses a language model in an unusual role: it reads the list of motifs like a sentence.",
  beats: [
    "Left: the input graph. Two motifs are marked on it, a ring and a star. Right: what earlier explainers return, a Boolean rule: ring AND star gives class 1. It is true or false. It does not say which motif matters more. The rule is a made-up example.",
    "The three motifs fly from the graph into the glass stack. The stack is a language model with three input tokens: ring, star, chain. Each motif is a \"graph word\", the whole graph is a \"graph sentence\". The bright arcs are attention: the embedding of each motif is updated with information from the other motifs in the same graph.",
    "On top of the stack the output is class 1. The bars on the right are the soft rule: one weight per concept. Ring contributes most, chain almost nothing. This is the gain over the hard rule in beat one. The bar lengths are a toy example.",
    "Inside the frame: graph classification on several datasets. Outside: concepts that are not motifs, for example a property of the whole graph. The abstract has no numbers."
  ],
  parts: [
    ["INPUT GRAPH", "One graph to classify. The shape is made up to contain a ring, a star and a chain.", 0],
    ["ring / star", "Graph concepts: small topological patterns (motifs) found inside the input graph. They play the role named concepts play in a concept bottleneck.", 0],
    ["TOY EXAMPLE · HARD RULE", "The output of earlier post-hoc methods: a Boolean formula over concepts, fitted to a trained GNN with a surrogate model.", 0],
    ["LANGUAGE MODEL READS THE GRAPH SENTENCE", "A language model whose tokens are motifs, not text. Input: the motifs of one graph. Output: one context-aware embedding per motif.", 1],
    ["context", "Attention between motif tokens. The vector for \"star\" depends on which other motifs are in the same graph.", 1],
    ["class 1", "The prediction. It is computed only from the concept embeddings, through the soft rule.", 2],
    ["CONTRIBUTION · TOY EXAMPLE", "How much each concept adds to the class score. This is what a soft rule gives you and a Boolean rule does not.", 2]
  ],
  asks: [
    ["Is the language model a pretrained LLM?", "The abstract only says language models are used to learn context-aware concept embeddings. It does not say whether a pretrained text model is reused or a small one is trained on graph sentences. Do not assume an LLM reads text here."],
    ["How is this different from an SAE feature?", "An SAE finds features after training and you hope they are readable. A bottleneck fixes the concepts first and forces the prediction to go through them. The cost: the model can only use concepts from the list."],
    ["What is a soft logical rule?", "A rule where each concept enters with a continuous weight in place of true or false. You can then rank the concepts by their contribution, which is what the bars show."]
  ],
  gaps: "how the motifs are found, which language model is used, the form of the soft rule, and all results."
},

"152672": {
  plain: "This is about explaining graph neural networks (GNNs), not LLMs. An explainer cuts a small subgraph out of the input and asks the GNN: is your prediction still the same? But a cut-out fragment does not look like any training graph, so the GNN's answer is unreliable. It is the same problem as zero-ablation in an LLM. The fix here: generate a full, natural-looking graph around the fragment and test that.",
  beats: [
    "The picture starts as the original graph. The mint hexagon is the candidate explanation. The pink crosses are the nodes that were cut away. What is left, the fragment, is fed to the GNN. The pink label says why that is a problem: the GNN was trained on whole graphs only.",
    "Right: the proxy graph. The mint nodes are the same hexagon, copied over. The gold nodes are a new background made by a generator that is conditioned on the hexagon. The gold glows sit on the edges where hexagon and background meet. A second network adjusts these boundary edges.",
    "Now both are compared. Left, the fragment: off distribution. Right, the proxy graph: a whole graph of the kind the GNN was trained on. Light runs through it: the GNN is evaluated on the proxy. Its answer is used to judge the explanation.",
    "Inside the frame: synthetic and real benchmarks. Outside: nobody checked how realistic the generated background is. If the generator adds structure that itself changes the prediction, the test is biased again."
  ],
  parts: [
    ["ORIGINAL GRAPH", "The input whose prediction should be explained. A made-up shape.", 0],
    ["explanation", "The subgraph the explainer proposes as the reason for the prediction.", 0],
    ["GNN on the fragment: off distribution", "The usual test: delete everything else and run the GNN on the rest. Such fragments never occurred in training.", 0],
    ["condition on subgraph", "The generator gets the explanation subgraph as input, so the background it makes fits that subgraph.", 1],
    ["PROXY GRAPH", "A stand-in input: the explanation subgraph plus a generated background. It is given to the GNN in place of the fragment.", 1],
    ["generated background · boundary repaired", "Gold nodes are generated. A \"topology boundary optimization network\" smooths the edges between the kept part and the new part.", 1],
    ["proxy: in distribution  ✓", "The claim: the proxy looks like a training graph, so the GNN's output on it can be trusted.", 2]
  ],
  asks: [
    ["How does this relate to activation patching?", "Same worry. Zero-ablation puts the model in a state it never saw, so people use mean or resample ablation. Here the \"ablated\" part of the input is not deleted. It is replaced by a plausible generated one."],
    ["What do \"structure\" and \"semantic\" stand for in the name?", "Structure: repair the edges at the boundary so the graph has no visible seam. Semantic: keep the generated background consistent with the meaning of the explanation subgraph, enforced with a contrastive loss."],
    ["What is fidelity here?", "A standard score for explainers: does the model's prediction stay when you keep only the explanation, and change when you remove it. It needs the model's output on edited graphs, which is why the off-distribution problem matters."]
  ],
  gaps: "the generator architecture, which GNNs and datasets, and every number."
},

"155424": {
  plain: "This is a statistics theory paper. There is no neural network and no LLM. The task is binary regression: predict a yes/no response B from yes/no inputs A. When B depends on several inputs jointly, the usual model needs one product feature per combination, and the list explodes. The paper rewrites any such dependence as a physics model with only pairwise links, by adding a few hidden bits.",
  beats: [
    "The three balls are the observed input bits A1, A2, A3. The small arrow on each shows its value: up is +1, down is -1. The pink triangle is a 3-body term: the response depends on the product of all three, as in parity. Looking at one bit or at one pair tells you nothing.",
    "The triangle is gone. A new mint ball sits in the middle: an auxiliary bit. It is not in the data, the construction adds it. The mint lines are couplings between two bits. With the extra bit, the three-way term is rebuilt from pairwise couplings only.",
    "Right: an energy ladder. Each horizontal line is the energy of one joint setting of all bits. In an Ising model, energy is a sum over the couplings. The ball drops to the lowest line, the ground state. The construction is made so that this ground state gives the regression target E[B | A].",
    "Inside the frame: the proofs and small proof-of-concept experiments. Outside: large real datasets."
  ],
  parts: [
    ["TOY EXAMPLE · OBSERVED BITS", "The covariates A, each +1 or -1. Three of them here. Made-up example.", 0],
    ["3-body term", "An interaction of three inputs at once: the product A1 · A2 · A3. A model with p inputs can have terms for every subset, 2 to the p of them.", 0],
    ["auxiliary bit", "An extra binary variable added by the construction. It has no meaning in the data. It exists so that pairwise couplings can express a higher-order term.", 1],
    ["TWO-BODY COUPLINGS ONLY", "Every line links exactly two bits. This is the T in T-LUBE: Two-body, Linear, Universal, Binary Effect.", 1],
    ["ENERGY", "The Ising Hamiltonian: a number for each joint setting of the bits, computed as a weighted sum over pairs. From physics, where bits are magnetic spins.", 2],
    ["ground state  =  E[B | A]", "Ground state: the setting with the lowest energy. E[B | A] is the average response for inputs A, the thing binary regression estimates.", 2]
  ],
  asks: [
    ["How is this interpretability of LLMs?", "It is not. The word here means: a model whose structure a person can read as a graph with pairwise links. Nothing is explained after the fact and no network is involved."],
    ["Why can one extra bit replace a 3-way product?", "It is a known trick from optimization: a cubic term over bits equals the minimum, over one new bit, of a quadratic expression. The minimum over the hidden bit does the work the product did. The paper proves this route works for any binary dependence, via SAT."],
    ["What do I get compared with listing all products?", "A graph. Nodes are bits, edges are couplings, and the hidden bits act as named intermediate variables. The full expansion gives a table with one coefficient per subset of inputs."]
  ],
  gaps: "how many auxiliary bits are needed, how the couplings are fitted from data, and what the experiments are."
},

"155571": {
  plain: "This is about explaining graph neural networks (GNNs), not LLMs. Most GNN explainers learn a soft mask: a weight between 0 and 1 on every edge. But the GNN was trained on graphs where an edge is either there or not. So the explainer takes gradients on inputs the model never saw. The paper's answer: train a second GNN, a surrogate, that is used to such weighted graphs, and explain that one.",
  beats: [
    "Left: one graph with a soft mask on it. Thick gold edges have a weight near 1, thin ones near 0. Right: a cloud where each dot is one graph, placed by how the GNN represents it. Violet dots are training graphs. The pink dots are soft-masked graphs. They sit apart: the GNN never saw inputs like them.",
    "The gold ball goes around a loop with two steps. Step 1: run the explainer on the surrogate GNN to find explanation subgraphs. Step 2: train the surrogate on the weighted graphs that step 1 produced. Repeat. In the cloud the pink group moves into the violet one.",
    "After the loop the former pink dots are mint and lie inside the cloud: for the surrogate, masked graphs are normal inputs. On the left the soft mask is replaced by its result: a small, sharp subgraph marked \"sparse explanation\".",
    "Inside the frame: several datasets, GNN types and explainers. Outside, in red, the main open point: the explanation belongs to the surrogate. The abstract calls it a faithful proxy for the original but reports no measure of the gap."
  ],
  parts: [
    ["SOFT MASK: FRACTIONAL EDGE WEIGHTS", "What explainers like GNNExplainer optimize: a continuous weight per edge, because a hard 0/1 choice has no gradient.", 0],
    ["GRAPHS AS THE GNN SEES THEM", "A schematic of the input distribution. Each dot is a graph. It is not a real embedding plot from the paper.", 0],
    ["training graphs: unweighted", "The graphs the original GNN was trained on. Every edge has weight 1.", 0],
    ["soft-masked graphs: outside", "The graphs the explainer feeds in while it optimizes the mask. Their edge weights are fractions.", 0],
    ["1 · find subgraph", "Run the explainer on the current surrogate and get edge weights for each graph.", 1],
    ["2 · adapt surrogate", "Train the surrogate GNN on those weighted graphs, so they become in-distribution for it.", 1],
    ["sparse explanation", "The final output: a small subgraph. Sparse masks are where the original problem was worst, the abstract says.", 2]
  ],
  asks: [
    ["Is this not explaining a different model?", "Yes, and the paper says so: the surrogate's explanation is a proxy. The bet is that a model trained on the same task, but robust to edge weights, relies on the same substructures. The abstract gives no number for how often that holds."],
    ["What is the LLM version of this problem?", "Any method that feeds the model inputs it never saw: zero-ablated activations, or soft prompts between real tokens. The gradient there may describe the odd input and not the real behaviour."],
    ["How is the surrogate related to the original GNN?", "It is trained by iterative re-weighting, in alternation with the explainer. Whether it starts as a copy of the original or is trained to match its outputs is not in the abstract."]
  ],
  gaps: "how the surrogate is tied to the original GNN, which backbones, explainers and datasets, and all numbers."
},

"156763": {
  plain: "This is about graph neural networks (GNNs), not LLMs. A model-level explanation answers: what does the GNN look for when it predicts this class, over all inputs? It is the graph version of feature visualization. Existing methods generate an ideal graph for the class, and it often looks like no real input. MatchEx searches real graphs for the shared pattern, and allows a class to have more than one.",
  beats: [
    "The four framed graphs are four real inputs that the GNN puts in the same class. The pink graph on top is what a generative method returns as \"the motif of this class\". It was optimized to score high, not to be real, and it appears in none of the four.",
    "Close-up of the first two graphs. One contains a ring of six nodes, the other a ring of five. They are not isomorphic, that is, not the same graph after renaming nodes. MatchEx uses a softer matching score, so both count as the same motif.",
    "All four again. The ring does not occur in graphs three and four. They share a star. So the class is split: subgroup 1 is explained by the ring, subgroup 2 by the star. The 6 on top is the number of datasets where the method beats the baselines.",
    "Inside the frame: six datasets, real and synthetic. Outside: a class with many rare motifs, where the split could produce many tiny subgroups."
  ],
  parts: [
    ["FOUR GRAPHS · ONE PREDICTED CLASS", "Real instances from the dataset that the trained GNN assigns to the target class. Shapes are made up.", 0],
    ["generated class motif: matches none", "The output of a generative model-level explainer: a synthetic graph optimized to give a high class score. Like a feature-visualization image.", 0],
    ["6-ring / 5-ring", "Two subgraphs found inside real instances. Different node counts, similar structure.", 1],
    ["similar, not isomorphic: one motif", "The matching objective. Isomorphism demands an exact copy. MatchEx scores how well two subgraphs correspond and accepts close ones.", 1],
    ["star", "A second motif, found in the instances the ring does not explain.", 2],
    ["SUBGROUP 1 / SUBGROUP 2", "A partition of the class's instances. Each subgroup has its own motif. Made automatically when one motif does not cover the class.", 2]
  ],
  asks: [
    ["What does \"multi-granular\" mean?", "Three levels from one method: one motif for a class, one motif per subgroup inside the class, and the motif located in a single graph. The last step is the same matching, run against one instance."],
    ["Why is a generated motif a bad explanation?", "Same reason an activation-maximized image looks strange. It maximizes the class score and nothing forces it to resemble data. A real chemist cannot map it to a molecule."],
    ["Is the motif what the GNN uses, or only what the data has?", "The abstract says the motifs are \"discriminative\" and \"recognized by the classifier\", so the GNN's output enters the objective. How exactly is not stated."]
  ],
  gaps: "the matching objective, how the GNN's output enters it, how the subgroups are cut, and all numbers."
},

"156795": {
  plain: "This is about classifiers in general, shown on image-style classes, not about LLM internals. But the tool is one you know: a linear probe on each layer. The new step comes after. The probe's confusion matrix (which class is mistaken for which) is read as a directed graph over classes. Then graph tools show which groups of classes a layer cannot separate, and how that changes during training.",
  beats: [
    "The grid is a confusion matrix. A row is the true class, a column is the class the probe predicted. The diagonal is left out, so a bright cell is a mistake. The brightest cell is in the row \"flatfish\" and the column \"man\": many flatfish examples are predicted as man. The six classes are a toy cut.",
    "Right: the same matrix drawn as a graph. Each dot is a class. An arrow from A to B means examples of A were predicted as B, and a thicker arrow means more of them. The thick pink arrow from flatfish to man is the bright cell from before.",
    "The gold dot on the line below is training time. As epochs pass, most arrows fade: those classes become linearly separable. The pair flatfish and man stays linked in both directions. A group of classes that keep confusing each other is a community in the graph.",
    "Inside the frame: what the method gives, a view per class, for any architecture. Outside: it does not say which features cause a confusion. That would need the tools you normally use."
  ],
  parts: [
    ["CONFUSIONS OF A LINEAR PROBE ON ONE LAYER", "Train a linear classifier on the activations of one intermediate layer. Count, per true class, what it predicts. One matrix per layer and per epoch.", 0],
    ["TRUE ↓ / PREDICTED →", "Rows are the correct class, columns the probe's answer. Cell (row, column) counts examples of the row class called the column class.", 0],
    ["flatfish / man", "Two class names. The abstract reports that the method revealed a similarity between these two.", 0],
    ["TRAINING EPOCH →  · SCHEMATIC", "The slider stands for checkpoints during training. The fading of the arrows is a drawing, not data.", 2],
    ["stays confused: a community", "Community: a set of nodes with many edges among them and few to the rest. Found with standard network-science algorithms.", 2],
    ["class-level view · any architecture", "It only needs activations and labels, so it works for any network. The unit of analysis is a class, not a neuron or feature.", 3]
  ],
  asks: [
    ["Why a graph and not just the matrix?", "With 100 classes a matrix is 10,000 cells and hard to read. As a graph you can run community detection, centrality and other standard measures, and compare the numbers across layers and epochs."],
    ["Which model and dataset is this?", "The abstract does not say. Flatfish and man are both class names in CIFAR-100, so an image classifier is likely. This is my guess."],
    ["What did they learn from it?", "Three kinds of findings are named: which classes are linearly separable at which layer, dataset problems such as ambiguous labels (confirmed in a human study), and differences between architectures."]
  ],
  gaps: "the models and datasets, which network-science measures are used, and any numbers."
}

});

RUSH.context({

"149065": {
  plain: "This is not about LLMs. The task is link prediction on a knowledge graph: facts stored as (head, relation, tail), and you must fill in a missing one. The usual models give every entity a vector and score triples with vector arithmetic, so there is no trace of why. This paper builds a network whose connections are the graph. Answering a query means activity spreading along paths, and you can watch which units fire.",
  beats: [
    "Left: a small knowledge graph. Each dot is an entity, each line is a known fact, with the relation written on it. Right: the query. The fact (Ana, citizen_of, ?) is not in the graph and must be predicted. An embedding model would compare vectors and output a name, with nothing to inspect.",
    "Activity starts at Ana and runs along both outgoing paths at the same time. The mint pulse goes through Lyon to France. The violet pulse goes through Lab to Spain. Each path is one candidate chain of relations that could imply citizen_of.",
    "The upper path is marked \"high confidence\" and the query box now shows France. Under the box is the rule that was used: born_in then city_of implies citizen_of. It is read from which units were active in which order, not fitted afterwards.",
    "Inside the frame: standard knowledge-graph benchmarks, link prediction only. Outside: reasoning over free text. Read the caption with care: accuracy matches the baselines, it is not higher. The gain is training speed and the trace."
  ],
  parts: [
    ["TOY EXAMPLE · KNOWLEDGE GRAPH", "Entities as nodes, facts as labelled edges. Five made-up entities. Real benchmarks have thousands.", 0],
    ["QUERY", "A triple with the tail missing. The model must rank all entities as possible answers.", 0],
    ["citizen_of ?", "The relation being asked for. No edge with this relation exists for Ana in the graph.", 0],
    ["born_in / city_of", "Relations on the edges. A sequence of them along a path is the raw material for a rule.", 0],
    ["high confidence", "Each candidate path gets a score. The answer comes from combining the paths with confidence-weighted scores.", 2],
    ["born_in → city_of  ⇒  citizen_of", "A compositional rule: two known relations in a row imply a third. The abstract says the model extracts such rules.", 2],
    ["RULE READ FROM UNIT ACTIVATIONS", "Units stand for entities and concepts, so the sequence of active units is already the reasoning path.", 2]
  ],
  asks: [
    ["What is \"path integration\" and why brain-inspired?", "In neuroscience it is how an animal tracks its position by adding up its own movements, with grid and place cells. Here each relation acts like a movement, and the network state after several relations is the place you arrive at. This is my reading of the abstract."],
    ["How is this different from an attribution graph on an LLM?", "An attribution graph is extracted afterwards from a model trained for something else. Here the units are assigned to entities and concepts by construction, so no extraction step is needed. The cost: it only does knowledge-graph queries."],
    ["Does it beat embedding models?", "No. The abstract says it matches strong embedding and rule-mining baselines, with better training efficiency. No numbers are given."]
  ],
  gaps: "the actual network equations, how confidence is computed, which benchmarks, and every number."
},

"150223": {
  plain: "This is computer vision, not LLMs. Few-shot segmentation: you give the model one image with an object marked (the support) and a new image (the query), and it marks objects of the same class there. Many such models work by comparing query patches with support patches. The paper's point: these comparison scores are already an attribution. You do not need gradients, you only need to read them out.",
  beats: [
    "Two grids, each is an image cut into patches. Left: the support image, with the gold cells showing the mask a human drew. Right: the query image. The mint cells are the mask the model predicts there. The model was never trained on this object class. The support example is all it has.",
    "The gold arcs run from patches in the query to patches in the support. Each arc is one matching score: the similarity between the feature vector of a query patch and that of a support patch. The model computes these scores anyway. AffEx collects them, at several feature levels.",
    "The support grid now shows an attribution map: how much each support patch contributed to the predicted mask. First a baseline, an ordinary attribution method adapted to this task, gives a scattered map. Then AffEx gives a compact one on the object. Both maps are drawings.",
    "Inside the frame: models with a matching step, on the standard few-shot segmentation (FSS) benchmarks. Outside: models with no matching step, where there are no scores to read."
  ],
  parts: [
    ["SUPPORT IMAGE + MASK", "The one labelled example given at test time. The mask says which pixels belong to the object.", 0],
    ["QUERY IMAGE", "The new image to segment. No label is given for it.", 0],
    ["PREDICTED MASK", "The model's output: the query patches it assigns to the object class.", 0],
    ["matching scores", "Similarities between query features and support features, from a vision backbone. The model's core computation, like an attention pattern across two images.", 1],
    ["ADAPTED BASELINE · SCHEMATIC", "A standard attribution method changed to work for this task. The abstract does not name which ones.", 2],
    ["AFFEX ATTRIBUTION · SCHEMATIC", "AffEx = Affinity Explainer. The matching scores, aggregated into one map over the support image.", 2]
  ],
  asks: [
    ["Is this not the same as reading attention maps?", "Close, and it has the same weakness. A score the model computes is not automatically what drives the output. The paper tests this with faithfulness metrics that it extends to this task, and reports that the scores beat standard attribution methods adapted to this task."],
    ["What do I do with the map?", "Two uses in the abstract: diagnose a model, and choose better support images. If the map falls on the background of the support image, that support example is a bad one."],
    ["Why would this be more faithful than gradients?", "The mask is computed from these scores, so they sit directly on the path from support to output. A gradient method has to go through the whole backbone and gets noisy."]
  ],
  gaps: "which segmentation models, which baselines, how the levels are aggregated, and all numbers."
},

"152763": {
  plain: "A compositional explanation describes one neuron with a logical formula over concepts, such as \"water OR (river AND NOT blue)\". The formula is scored by how well it overlaps with the inputs where the neuron fires. The space of formulas is huge, so earlier work grows a formula one concept at a time with beam search. This paper changes only the search. The neuron and the score stay the same.",
  beats: [
    "The three cards on top are single concepts A, B, C. The bar in each card is its alignment: how well \"concept present\" overlaps with \"neuron active\". Standard beam search keeps the best cards and extends them by one concept. B has a short bar, so it is dropped. The best result it reaches is A OR C.",
    "The new search is allowed to join whole formulas, not only add one concept to a survivor. Gold arrows: B and C are joined into B AND NOT C. B is weak alone but useful inside this formula. The gold text is the second idea: formulas that compute the same function, like A OR C and C OR A, take one place in the beam.",
    "Mint arrows: the two mid-level formulas are joined into A OR (B AND NOT C). Its bar is the longest. The incremental search could not reach it, because it had thrown away B at the start.",
    "Inside the frame: neurons from language and vision models, at a similar runtime. Outside: long formulas, where nobody can compute the true optimum to compare with."
  ],
  parts: [
    ["TOY EXAMPLE · BAR = ALIGNMENT WITH THE NEURON", "Alignment is usually IoU: inputs where the formula is true, against inputs where the neuron is above a threshold. Bar lengths are made up.", 0],
    ["A / B / C", "Concepts with labels on the data: an object class for a vision neuron, a word property for a language neuron.", 0],
    ["dropped", "Beam search keeps only the top few candidates per step. Everything else is discarded and never extended.", 0],
    ["incremental: best found", "Incremental means: formula of length n+1 = a kept formula of length n plus one concept.", 0],
    ["B AND NOT C", "A candidate built by joining two parts directly. The incremental search never forms it, because B was gone.", 1],
    ["A OR C ≡ C OR A: one beam slot, not two", "Functional equivalence. Formulas with the same truth table are one class. Only one is kept, so the beam holds more different candidates.", 1],
    ["higher alignment", "The final formula overlaps better with the neuron's firing pattern than the incremental result.", 2]
  ],
  asks: [
    ["Where do the concepts and the neuron come from?", "The neuron is a unit in a trained vision or language model. The concepts come from an annotated dataset. In the original line of work this was Broden segmentation masks for vision. The abstract does not name the data used here."],
    ["How is this different from autointerp on SAE latents?", "Autointerp asks an LLM for a free-text description. Here the description is a logical formula over a fixed concept list, and the score is an exact overlap. More rigid, but you can search it and sometimes prove the best formula."],
    ["What does \"optimal explanation\" mean here?", "For short formulas you can enumerate all of them and find the true best one. The paper counts how often each search finds that one. The new search finds it much more often, the abstract says, without a number."]
  ],
  gaps: "which models and concept datasets, the beam width, the formula length, and how large the gain is."
},

"152976": {
  plain: "This is medical imaging, not LLMs. A pathology slide is too large for one network, so it is cut into thousands of tiles and the model sees the slide as a bag of tiles with one label, for example tumour or not. That setup is multiple instance learning (MIL). Explanations are usually heatmaps over tiles. This paper asks a different question: by which logic does the model combine the regions?",
  beats: [
    "The grid is one slide. Each cell is one tile. Pink is a normal attribution heatmap: bright tiles pushed the prediction most. Two regions light up, A and B. The pink line below is what the heatmap cannot tell you: does the model need both, either one, or A only when B is absent?",
    "Right: three candidate rules over A and B. Symb-xMIL does not train anything. For each rule it computes an alignment score: how closely the model's output behaves like that rule. The bars are these scores. All values are a toy example.",
    "The longest bar turns mint: A AND NOT B. This is the rule the model's behaviour follows best. With synthetic bags, where the authors planted the rule, the method finds the planted one. On real tumour slides, the best rules showed that the model treats groups of slides differently and exposed errors.",
    "Inside the frame: synthetic data, one tumour detection task, and one task predicting HPV status on TCGA-HNSCC, a public head and neck cancer cohort. Outside: other cohorts."
  ],
  parts: [
    ["SLIDE = BAG OF TILES · ONE LABEL", "The MIL setup. The label belongs to the whole slide. No tile has its own label.", 0],
    ["ATTRIBUTION HEATMAP", "The usual explanation: one importance value per tile, from attention weights or an attribution method.", 0],
    ["A / B", "Two input features, here two tissue regions. In the paper these are human-readable features of the slide.", 0],
    ["A and B?  A or B?  A without B?", "The open question after a heatmap: how the evidence is combined.", 0],
    ["RULE ALIGNMENT · TOY EXAMPLE", "One score per candidate rule. High means the model's output follows that logical relationship between the features.", 1],
    ["A AND NOT B", "One candidate rule: predict positive when A is present and B is absent.", 1],
    ["best-aligned rule: the model's logic", "The rule with the highest score is reported as the description of the model's decision.", 2]
  ],
  asks: [
    ["How is the alignment score computed?", "The abstract does not say. A natural way is to remove or keep the tiles of A and B in all four combinations and compare the model's outputs with the truth table of the rule. That is my guess, not the paper's statement."],
    ["How does this relate to what I know?", "It is the same idea as compositional explanations of neurons: describe a unit with AND, OR, NOT over concepts. Here the unit is the model's final output and the concepts are tissue features."],
    ["What was the clinical finding?", "On the HPV task, the rules split patients into groups with different survival, beyond what HPV status alone gives. The abstract calls the relevance \"potential\"."]
  ],
  gaps: "how features A and B are defined, how alignment is computed, which MIL models, and all numbers."
},

"154078": {
  plain: "This is time series classification, for example heart signals, not LLMs. Post-hoc attribution marks which time points mattered, but the classifier still reads the whole input, so you cannot be sure it relies on the marked parts. Here the attribution is turned into a hard filter. A small gate keeps a few regions, and a student classifier is trained to work from those regions only. Then the explanation is true by construction.",
  beats: [
    "Four wavy lines: one input with four channels, time goes left to right. The two violet boxes are what a post-hoc attribution method marks as important for this input. The pink line is the problem: the classifier still gets every time point, so the boxes are a claim, not a guarantee.",
    "The boxes are now mint and labelled \"gate: keep\". Everything else is covered by dark panels: gated out, the student never sees it. The gate is a small network that learned to output such masks. The student is trained by distillation to give the same prediction as the original classifier, the teacher.",
    "The big number: across datasets the student needs about 20 to 45% of the input to stay competitive. Below it, the ECG dataset MIT-BIH, where doctors marked the relevant regions: there 10 to 20% is enough, and the kept parts agree with the marked ones.",
    "Inside the frame: eight datasets, four label ratios, five seeds each. Outside: a check against expert-marked regions on any dataset other than MIT-BIH."
  ],
  parts: [
    ["INPUT TIME SERIES", "One example to classify. Several channels over time, such as ECG leads. A \"feature\" is one time point of one channel.", 0],
    ["post-hoc attribution", "An importance map computed after training on the base classifier. The abstract does not name the method.", 0],
    ["classifier still reads everything", "The base classifier (F-JEPA). Semi-supervised: trained with few labels plus an auxiliary task of forecasting in embedding space.", 0],
    ["gate: keep", "The Sensory Gate. Trained with binary cross-entropy to predict, per input, the mask that a greedy search over the attribution map found sufficient.", 1],
    ["gated out", "Regions the gate masks. They are removed from the student's input.", 1],
    ["student = teacher's prediction", "Knowledge distillation. The student sees only gated input and is trained to match the teacher's outputs.", 1],
    ["20–45%", "Fraction of input features the gate keeps while accuracy stays competitive, over the eight datasets.", 2],
    ["MIT-BIH ECG: 10–20% KEPT", "MIT-BIH is an arrhythmia ECG dataset with ground-truth saliency annotations. Used to check the gate against domain-relevant regions.", 2]
  ],
  asks: [
    ["What do post-hoc and ante-hoc mean?", "Post-hoc: explain a finished black box afterwards. Ante-hoc: build the model so the explanation is part of how it computes. This paper starts with the first and ends with the second."],
    ["Why not use the attribution mask directly?", "Computing attribution plus a greedy search for every input is slow. The gate \"amortizes\" it: one cheap forward pass gives the mask. Also the student has to be trained on masked input, or it would be off distribution."],
    ["Is the student explaining the teacher?", "Only partly. The student matches the teacher's predictions, but it is a new model. What is guaranteed is about the student: it cannot use the gated-out parts."]
  ],
  gaps: "which attribution method, the architecture of gate and classifier, and the accuracy numbers."
},

"154419": {
  plain: "No model internals here. You have only an API. You want to learn a property of the model behind it, for example which family it belongs to. A known trick: send the same queries to many models, embed their text answers, and get one point per model. Models of one kind then lie close together. This works well or badly depending on the queries. The paper gives a theory for what makes a query set good.",
  beats: [
    "Left: the API box. Gold balls go in: the queries. Answers come out and are embedded with a text embedding model. All answers of one model together give one dot in the cloud. Violet dots are models of class A, blue of class B. With this query set the two classes overlap. You cannot tell them apart.",
    "A different set of queries is sent. The same models now land in two separate groups. The discriminative factorization is a statistical model that describes each query by how much it pulls the classes apart. A query set is good when its queries do this strongly.",
    "The chart: left to right is the number of queries you may send. Up is the probability that your classifier is no better than a coin flip. Both curves fall exponentially. The mint one, a good query set, falls much faster. On three tasks, the rate estimated from the theory matched the measured one. The curves are drawings.",
    "Inside the frame: three auditing tasks. Outside: a property for which no labelled example models exist. The method needs known classes to estimate anything."
  ],
  parts: [
    ["API", "A generative model you can only query. No weights, no activations, no logits.", 0],
    ["queries", "The prompts sent to every model. The whole paper is about which prompts to choose.", 0],
    ["ONE POINT = ONE MODEL, FROM ITS EMBEDDED ANSWERS", "Embed each answer, then build a low-dimensional vector per model from how its answers relate to those of other models.", 0],
    ["class A / class B", "The model-level property to predict. The abstract does not say which properties the three tasks use.", 0],
    ["good query set: classes separate", "Queries on which models of different classes answer differently. Selected with the estimated \"discriminative field\".", 1],
    ["QUERY BUDGET", "How many queries you send per model.", 2],
    ["P(CHANCE-LEVEL RESULT)", "Probability that classification with this budget is at chance level. The theory says it decays exponentially in the budget.", 2],
    ["weak set / good set", "Two query sets with different decay rates. The rate is what the factorization parameters predict.", 2]
  ],
  asks: [
    ["How is this interpretability of LLMs?", "It is black-box auditing. You learn a property of a model from its behaviour only. For you it is the opposite end from mechanistic work: no access inside, but it works on closed models."],
    ["What is the nearest thing I know?", "A linear probe, but one level up. A probe classifies activations of one model. This classifies whole models, and the \"activation\" of a model is its set of embedded answers."],
    ["What do I get from the theory in practice?", "A way to rank query sets before spending the budget. The selected sets came out in the same order as oracle sets chosen with full knowledge, the abstract says."]
  ],
  gaps: "what the three tasks and the models are, the embedding model, and the form of the factorization."
},

"155074": {
  plain: "Neural combinatorial optimization means a neural network that solves problems like routing: it builds a solution step by step, picking the next city each time. The network here is not an LLM. The paper distils such a solver into a set of short programs, written by an LLM, plus a small router that mixes them. The programs are the readable part. It is a concept bottleneck where each concept is a program.",
  beats: [
    "Left box: the route state, what the solver sees at one step, such as cities visited and position. Right: the action, the next city. The violet arc that jumps over the middle is the neural solver: state in, action out, nothing readable between. The four empty bars in the middle are not used yet.",
    "Now the path goes through the middle. Each row is one program from the bank. An LLM wrote it. Given the route state, each program outputs its own probabilities for the next city. The bar is the weight a small router network gives that program at this step. The weighted mix gives the action.",
    "The same picture at two moments of solving. Early in the search the weight is on \"nearest\". Late in the search it moves to \"2-opt\". This shows the paper's finding: the solver behaves like different classic heuristics at different stages. The names and weights are toy values.",
    "Inside the frame: neural solvers for combinatorial problems. Outside: the solver's internal mechanism. The programs imitate what the solver does, they do not show how its weights do it."
  ],
  parts: [
    ["ONE STEP OF A ROUTING PROBLEM", "The solver works step by step. The picture shows one step. A full solution is many such steps.", 0],
    ["route state", "The input at this step: the problem instance and the partial route so far.", 0],
    ["neural solver: no readable rule", "The black-box policy being explained. It is the teacher. Its outputs are the training target.", 0],
    ["PROGRAM BANK · TOY NAMES", "A set of short programs evolved by an LLM. The four names are classic routing heuristics used as stand-ins. The real programs are not in the abstract.", 0],
    ["LLM writes", "The LLM proposes and rewrites programs. Feedback comes as text built from the errors: the \"textual gradient\".", 1],
    ["next city", "The action. In the distilled model it is computed only from the programs' proposals, mixed by the router.", 1],
    ["EARLY IN THE SEARCH / LATE IN THE SEARCH", "Two stages of building a solution. The router weights differ between them.", 2],
    ["A MIX OF CLASSIC HEURISTIC VARIANTS", "The reported finding: the solver's behaviour can be approximated as a composition of known heuristics.", 2]
  ],
  asks: [
    ["Why is this called a bottleneck?", "In a concept bottleneck model the prediction may only use a list of named concepts. Here the action may only use the per-step action distributions of the programs. Everything the student does passes through them."],
    ["What is a hybrid textual-numerical gradient?", "The router is a network and gets ordinary gradients. Programs are text and cannot. So the numeric error signal is turned into text feedback for the LLM, which edits the programs in context. That is how I read \"Block I\"."],
    ["Is this mechanistic interpretability?", "No. It is behavioural distillation into a readable surrogate, like fitting a decision tree to a network. It tells you what the solver's policy looks like, not which circuits compute it."]
  ],
  gaps: "which solvers and problems, the size of the bank, which LLM, and how close the match is."
},

"155599": {
  plain: "This is about explaining time series classifiers, not LLMs. Attribution methods for time series usually score each short pattern by itself. But the same pattern can matter at one place in the signal and not at another, depending on what happens around it. CoLaX is a post-hoc explainer that scores each local pattern given the context of the whole series.",
  beats: [
    "The wavy line is one time series, time goes left to right. Two boxes mark the same short pattern, a blip, once early and once late. The two blocks below are the importance a standard explainer gives each one. They are equal, because the explainer looks at each blip alone.",
    "The gold arc over the whole line is the global context: a summary of the full series. The gold dot and its two arrows show that this summary is passed to the scoring of each blip. So the importance of a local pattern is now computed as a function of the pattern and the context together.",
    "The two blocks now differ. The early blip gets almost no importance: \"not here\". The late blip gets a tall mint block: \"matters here\". The pattern is the same, the context is different. The abstract reports that such explanations are more faithful and more stable than baselines.",
    "Inside the frame: post-hoc explanation of time series classifiers. Outside: other data types. The abstract names no dataset and has no numbers."
  ],
  parts: [
    ["TOY EXAMPLE · ONE TIME SERIES", "One input to a trained classifier. A drawing with one channel, not real data.", 0],
    ["blip / same blip", "A local pattern: a short window of the signal with the same shape in both places.", 0],
    ["IMPORTANCE", "The attribution score of that window for the classifier's prediction. Bar height is made up.", 0],
    ["global context", "A representation of the whole series. CoLaX conditions the local scores on it. How it is computed is not in the abstract.", 1],
    ["not here / matters here", "The result: the same local shape gets different importance at different positions.", 2],
    ["time series classifiers · post-hoc", "The explainer is applied to an already trained classifier. It does not change the classifier.", 3]
  ],
  asks: [
    ["What do faithful and stable mean here?", "Faithful: if you remove the parts marked important, the prediction changes, and if you remove the others, it does not. Stable: a small change of the input does not give a very different explanation."],
    ["Is this like attention over the sequence?", "In spirit yes. Attention also lets the meaning of a token depend on the others. But here it is inside the explainer, not inside the classifier. The classifier is unchanged."],
    ["What is the context-conditioning mechanism exactly?", "The abstract only calls it \"principled\". It says global context modulates the importance of local patterns. The architecture and the training loss of the explainer are not described."]
  ],
  gaps: "the mechanism itself, the classifiers, the datasets, the baselines, and all numbers."
}

});

RUSH.context({

"139691": {
  plain: "This is about SHAP on classical models, not LLM internals. SHAP gives each input feature a share of one prediction. Exact Shapley values are too expensive, so SHAP estimates them from random samples. The paper reruns the same estimator on the same model and the same input and shows the answer changes, often in which feature comes first. They call this explanation multiplicity and build a protocol to measure it.",
  beats: [
    "Five bars: the SHAP values of features x1 to x5 for one prediction. Taller means the feature is credited with more of the prediction. The label on top says which feature is ranked first. Run 1 gives x2. Then SHAP runs again, nothing else changes, and the pink bar x4 is first. The values are a toy example.",
    "Two gold dials on the right. MODEL SEED: the random seed used when the model was trained. EXPLAINER SEED: the seed for SHAP's own sampling. The protocol turns one dial while the other stays fixed. Each turn redraws the bars. So you can say how much of the disagreement comes from the model and how much from the explainer.",
    "Two stacked bars show where the disagreement comes from. Violet: model seed. Blue: explainer seed. With small datasets the violet part is larger: retraining changes the model itself. At scale the blue part is larger: the model is stable but SHAP's sampling is not. The proportions are drawings.",
    "Inside the frame: several datasets, model classes and sampling strategies. Outside: other attribution methods. The caption adds two things: better samplers still reorder the top features, and deterministic variants are stable only because they compute something else."
  ],
  parts: [
    ["SHAP VALUES · TOY EXAMPLE", "One attribution per input feature for one prediction. Estimated by sampling feature coalitions against a background dataset.", 0],
    ["RUN 1 · top feature: x2", "The feature with the largest SHAP value in this run. This is what a user reads as \"the reason\".", 0],
    ["RUN 2 · top feature: x4", "Same trained model, same input, same prediction. Only SHAP's random sampling was repeated.", 0],
    ["MODEL SEED", "Randomness in training: initialisation, data order, subsampling. A new seed gives a slightly different model with similar accuracy.", 1],
    ["EXPLAINER SEED", "Randomness inside the SHAP estimator: which coalitions and which background rows are sampled.", 1],
    ["SOURCE OF DISAGREEMENT · SCHEMATIC", "How the variability splits between the two seeds. The abstract gives the direction, not the numbers.", 2],
    ["SMALL DATA / AT SCALE", "Two data regimes. Small: model-induced variability dominates. Large: explainer-induced variability dominates.", 2],
    ["single run = one draw", "The paper's advice: treat one SHAP output as one sample from a distribution, not as the answer.", 2]
  ],
  asks: [
    ["Why does ℓ2 distance miss this?", "Two SHAP vectors can be close as vectors while the top features swap places, when their values are nearly equal. A person reads the ranking, so the paper also uses rank-based and set-based metrics, such as whether the top-k set stays the same."],
    ["What are the Dirichlet and Mallows null models for?", "They answer: how much disagreement would pure chance give? Dirichlet generates random attribution magnitudes, Mallows generates random rankings around a centre. Observed disagreement is compared with these baselines."],
    ["Does this matter for attribution on LLMs?", "The paper only tests SHAP. But any sampled attribution has the same question: integrated gradients with random baselines, or patching with resampled inputs. Rerun it with new seeds before you trust a ranking."]
  ],
  gaps: "which datasets and models, the sampling budgets, what CTE stands for, and the size of the effects."
},

"148627": {
  plain: "This is about tabular classifiers, not LLMs. A counterfactual explanation answers: what is the smallest change to this input that flips the decision? For a denied loan: \"with more income you would be approved\". The closest change is often useless, such as a lower age. CounterFlowNet is a generator that edits one feature at a time and can be told which edits are forbidden.",
  beats: [
    "Five boxes: the features of one loan applicant. The lines lead to the classifier's decision below. First it says LOAN: DENIED. Then the pink box shows the closest counterfactual: change AGE from 41 to 33 and the loan is approved. The pink line says why this explanation is useless.",
    "AGE is now gold and LOCKED: an action mask forbids editing it. A gold ball marks the generator's moves. Step 1: INCOME goes from 30k to 38k. Step 2: DEBT goes from 12k to 8k. Each step is one action: pick a feature and a new value. The decision below is still shown as denied until the edit is complete.",
    "The two edited boxes turn mint and the decision is LOAN: APPROVED. Two of five features changed, the rest are untouched. The 8 on the right: on eight datasets, under two evaluation protocols, every generated counterfactual respected the constraints.",
    "Inside the frame: eight tabular datasets. Outside: images and text, where \"change one feature\" has no clear meaning."
  ],
  parts: [
    ["TOY EXAMPLE · ONE LOAN APPLICANT", "One row of a table, mixed types: numbers (age, income) and categories (education, job). Invented values.", 0],
    ["LOAN: DENIED", "The output of the classifier being explained. The generator does not change the classifier. It searches for inputs.", 0],
    ["closest flip", "The nearest input with the other decision. Nearest in feature space does not mean something a person can do.", 0],
    ["LOCKED", "An actionability constraint. Immutable: the feature may not change. Monotonic: it may only move one way. Enforced by masking actions at inference time.", 1],
    ["step 1 / step 2", "The generator is a conditional GFlowNet. It builds the counterfactual as a sequence of single-feature edits and can stop at any step.", 1],
    ["2 of 5 features changed", "Sparsity. Because every edit is a separate step, few steps means few changed features.", 2],
    ["LOAN: APPROVED", "Validity: the edited input really gets the other decision from the classifier.", 2]
  ],
  asks: [
    ["What is a GFlowNet?", "A generative model that builds an object step by step. It is trained so that the chance of ending at an object is proportional to a reward you define. So it does not return one best answer. It samples many different good ones."],
    ["What is in the reward here?", "Four things from the abstract: validity (the decision flips), sparsity (few features change), proximity (values stay close), plausibility (the result looks like real data). The user sets how they are weighted."],
    ["How does this relate to my work?", "It is an input-space counterfactual, like a minimal prompt edit that flips a model's answer. It says nothing about internals. The masking trick is the useful part: constraints change at inference time with no retraining."]
  ],
  gaps: "which classifiers and datasets, the exact reward, the baselines, and all numbers."
},

"149276": {
  plain: "This is theory for kernel methods (kernel ridge regression, Gaussian processes, SVMs), not neural networks. Shapley values are the standard way to split a prediction among input features, but computing them exactly needs every subset of features. The paper shows that for one common family, product kernels, the exact values can be computed fast. The trick is how \"remove a feature\" is defined.",
  beats: [
    "The row of boxes is the kernel: the function a kernel method uses to compare a new input x with a training point x′. In a product kernel it is one factor per feature, multiplied. The pink number below is the problem: with d features there are 2 to the d subsets (coalitions), so existing methods sample and get an approximate answer.",
    "The third box turns gold and its content becomes 1. That is the whole removal rule: to compute the model without feature 3, replace its factor by 1, the number that changes nothing in a product. No sampling of replacement values and no model of the data distribution is needed.",
    "The pink number becomes mint: quadratic time in d for all features together. The mint light that sweeps over the boxes stands for the shared recursion. Partial results computed for one feature are reused for the next, so the cost per feature is linear on average.",
    "Inside the frame: any product kernel, and two kernel statistics, MMD and HSIC. Outside: kernels that do not factorize over features. The abstract reports no experiments or timings."
  ],
  parts: [
    ["A PRODUCT KERNEL: ONE FACTOR PER FEATURE", "A kernel that is a product of one-dimensional kernels. The usual RBF (Gaussian) kernel is one, because the exponential of a sum is a product.", 0],
    ["k(x, x′) =", "The similarity between input x and training point x′. The model's prediction is a weighted sum of these over the training points.", 0],
    ["FEATURE 1", "One input dimension. Its factor only looks at that coordinate of x and x′.", 0],
    ["2ᵈ", "The number of feature subsets. The Shapley value of a feature averages its contribution over all of them.", 0],
    ["feature 3 removed", "The paper's value function: a coalition without feature 3 is the same kernel with that factor set to 1.", 1],
    ["O(d²)", "Total cost for the exact Shapley values of all d features. PKeX-Shapley is the name of the algorithm.", 2],
    ["product kernels · also MMD and HSIC", "MMD measures how different two samples are. HSIC measures dependence between two variables. Both are built from kernels, so the same attribution applies.", 3]
  ],
  asks: [
    ["Why does a product make this fast?", "With the factor-to-1 rule, the value of a coalition is a product over its members. Sums of such products over all subsets of a given size are elementary symmetric polynomials, and those have a fast recursion. This is my reading. The abstract only says \"shared recursive formulations\"."],
    ["How is this different from KernelSHAP?", "The name is confusing. KernelSHAP is a sampling estimator for any model. This paper is for models that are kernel machines, and it is exact, with no sampling error."],
    ["Is setting a factor to 1 the \"right\" way to remove a feature?", "It is a choice. Standard SHAP removes a feature by averaging over its values in the data. This rule ignores the data distribution. The paper argues it is the natural one for product kernels and that it fixes a unique decomposition of the model."]
  ],
  gaps: "any experiment, runtime or comparison with sampling methods, and the exact recursion."
},

"149967": {
  plain: "A concept-based explanation says \"the model output gull because the concepts beak and wing were active\". But a concept can be active together with an output and have no effect on it. You know this problem from probes: readable does not mean used. This paper trains the concept layer so that the credit given to each concept is causal, tested with interventions. The models are vision and control networks, not LLMs.",
  beats: [
    "Left: the input image. Middle: three concepts with their activation as a bar. Right: the output class. All three concepts are active and the model says gull. Then \"water\" is set to low by hand. The output stays gull. So water fires with the output but does not drive it. A normal concept explanation would still list it.",
    "Training with the new objective. One concept at a time gets a different, realistic value, drawn from a learned generator (\"sampled by a flow\"). When beak or wing is changed, the output flips to tern. The loss uses these interventions to tie each concept's credited share to its real effect.",
    "After training. The bar of \"water\" is near zero, and its line to the output is thin. The three mint check marks are the three conditions the training enforces. They are written out in the parts list below.",
    "Inside the frame: three domains, aircraft control, driving, and fine-grained image classification. Outside: concepts nobody labelled. The method needs a given list of concepts."
  ],
  parts: [
    ["TOY EXAMPLE", "A bird image and three made-up concepts. The paper's image experiments are fine-grained classification, the abstract does not say which dataset.", 0],
    ["CONCEPTS", "Human-named intermediate variables. The model holds one embedding per concept, and the output is computed from these embeddings.", 0],
    ["set to low", "An intervention: overwrite one concept's value and rerun the rest of the model. Same idea as activation patching.", 0],
    ["fires with the output, does not drive it", "Correlational, not causal. The concept is predictable from the input but the output does not depend on it.", 0],
    ["sampled by a flow", "A normalizing flow per concept, trained to model that concept's values. It supplies realistic counterfactual values, like resample ablation instead of zero ablation.", 1],
    ["NECESSARY", "A concept that is irrelevant for this sample must have zero effect when it is changed.", 2],
    ["SUFFICIENT", "The relevant concepts alone must reproduce the model's full output.", 2],
    ["INDEPENDENT", "The total effect must be the plain sum of the per-concept effects, with no interaction terms.", 2]
  ],
  asks: [
    ["What is mediation analysis?", "A tool from causal statistics. It asks how much of the effect of input on output passes through a middle variable, the mediator. Causal tracing and activation patching in LLMs are mediation analysis. New here: it is used as a training loss, not only as a test."],
    ["Does this explain an existing model or build a new one?", "Both uses are named. As an evaluation tool it scores any model per sample. As a training objective it shapes the concept embeddings of the wrapped model. \"Wrapper\" suggests it sits on top of a base network. That part is my reading."],
    ["What does it cost?", "Forcing effects to add up linearly limits what the layer after the concepts can compute. Whether accuracy drops is not in the abstract."]
  ],
  gaps: "where the concepts come from, the base models, the datasets, accuracy after training, and all numbers."
},

"150129": {
  plain: "This is about small interpretable models for tables, not LLMs. A generalized additive model (GAM) predicts with a sum of curves, one curve per feature, so you can plot and check every part. It fails when the effect of one feature depends on another. The usual fix adds 2D interaction terms, which are hard to read. CALMs keep 1D curves but allow several per feature, with a simple rule that says which one applies.",
  beats: [
    "A chart of one feature's effect. Left to right: the value of feature x. Up: how much it adds to the prediction. A GAM learns one such curve per feature. Here the curve is almost flat. The pink line says why: for young people the effect goes up, for old people it goes down, and one curve averages the two away.",
    "The same chart now has two curves for the same feature: mint for age up to 50, blue for age over 50. The gold diamond on the right is the rule that chooses: a threshold on another feature, here age. For one input only one of the curves is used.",
    "The line at the bottom right is an accuracy scale, with no numbers. GAM is at the low end. GA2M, the model with pairwise terms, is at the high end. CALM sits close to GA2M. And unlike GA2M, everything a CALM learned is still a set of 1D curves.",
    "Inside the frame: classification and regression tasks on tables. Outside: interactions that a threshold cannot express, for example an effect that changes smoothly with a second feature."
  ],
  parts: [
    ["FEATURE x (TOY EXAMPLE)", "One input column of a table. The example with age is invented.", 0],
    ["EFFECT ON PREDICTION", "The shape function: what this feature adds to the output at each of its values. The prediction is the sum of these over all features.", 0],
    ["GAM: the two groups cancel out", "A GAM has no way to make the curve of x depend on age. It fits the average effect over everyone.", 0],
    ["age ≤ 50 ?", "A region rule: a threshold on a feature that x interacts with. Regions are defined separately for each feature.", 1],
    ["curve 1 / curve 2", "Two shape functions for the same feature, each active in its own region. Inside one region the model is still additive.", 1],
    ["GAM / CALM / GA2M", "GAM: one curve per feature. GA2M: curves plus selected 2D surfaces for feature pairs. CALM: Conditionally Additive Local Model, this paper.", 2],
    ["ACCURACY → · SCHEMATIC, NO NUMBERS GIVEN", "Only the order is from the abstract: above GAMs, broadly comparable to GA2Ms.", 2]
  ],
  asks: [
    ["How are the regions and curves found?", "By distillation, the abstract says: the pipeline finds regions where the remaining interactions are small, then fits the curves by region-aware backfitting. Backfitting means: fit one curve to what the others leave unexplained, and cycle. The teacher model is not named."],
    ["Why is a 2D term worse for auditing?", "A curve you can check at a glance: does risk go up with dose? A surface over two features is a heatmap. With many pairs nobody checks them all. A threshold plus two curves stays readable."],
    ["Is this relevant to LLM interpretability?", "Not directly. It belongs to the \"interpretable by design\" line of work for tabular data, used in medicine and credit scoring."]
  ],
  gaps: "how many regions per feature, the teacher model, the datasets, and every accuracy number."
},

"150538": {
  plain: "This is theory about explanations with a formal guarantee, not about LLM internals. A sufficient explanation is a set of input features such that, if you fix them, the prediction cannot change whatever the other features are. You want the smallest such set, with a proof. For a general network that is intractable. For additive models it is easy. This paper asks what happens in between, when a few features interact.",
  beats: [
    "Six boxes: the feature values x1 to x6 of one input. Lines lead to the model output below: class 1. The pink question: which smallest group of these boxes, held fixed, already forces class 1? Finding it means checking every possible value of all the other features.",
    "The gold arcs mark interactions: x1 with x2, and x4 with x5. The model is a sum of small networks, most of them reading one feature, a few reading a group. When such arcs are few, the search stays tractable. That is the first of the two settings the paper finds. The second one changes the definition of sufficiency.",
    "The answer: x2 and x5 are mint and marked \"fixed\". The other four boxes flicker through random values, marked \"any value\", and the output stays class 1. Two of six features are enough, and the algorithm proves that no smaller set works.",
    "The pink mark on the left is the hardness result: in general the problem is Σ2P-hard, even when each interaction involves a constant number of features. Inside the frame are the two settings that escape this. Outside: models where many features interact."
  ],
  parts: [
    ["TOY EXAMPLE · ADDITIVE MODEL WITH INTERACTIONS", "A neural additive model (NAM) is a sum of one small network per feature. \"Any-order\" adds networks over pairs, triples or larger groups.", 0],
    ["f(x) = class 1", "The prediction to be explained, for this one input.", 0],
    ["smallest sufficient subset = ?", "The explanation looked for: the fewest features that, when fixed, provably determine the prediction. Also called cardinally minimal.", 0],
    ["few interactions", "Sparsity of the interaction structure: only a few groups of features share a sub-network.", 1],
    ["fixed / any value", "Fixed features keep their value from the input. The rest may take any value in their range. The class must not change.", 2],
    ["PROVABLY MINIMAL · 2 OF 6", "A guarantee, not a heuristic score: no set of size one is sufficient here.", 2],
    ["Σ₂ᴾ-hard", "A complexity class one level above NP. The question has the form \"is there a subset such that for all values of the rest...\". Worst-case exponential time is unavoidable.", 3]
  ],
  asks: [
    ["Why is this easy for a purely additive model?", "Each free feature can do its worst independently of the others. So you add up the worst case of every free feature and see if the class survives. With interactions, the worst cases are tied together and you must search over joint values."],
    ["How does this differ from attribution like SHAP?", "SHAP gives every feature a score, with no guarantee. This gives a set with a proof: these features alone determine the output. The price is that it only works for restricted model classes."],
    ["What is \"interaction-aware sufficiency\"?", "The abstract only says it is a stronger notion of sufficiency that makes the problem tractable. My guess is that interacting features are treated as a group. The definition is not in the abstract."]
  ],
  gaps: "the two definitions in detail, the datasets, and how much smaller and faster the explanations are."
},

"151220": {
  plain: "This is theory for black-box classifiers on discrete features, not LLM internals. It defines a global explanation: a small set K of features that mostly decides the label over all inputs. The test: draw two random inputs that agree on K and differ freely elsewhere. If the classifier nearly always gives both the same label, K explains the classifier. The paper gives an algorithm with a guarantee to find the best K.",
  beats: [
    "Two rows of boxes: two random inputs x and x′ with eight discrete features each (values a, b, c). The gold boxes are the set K, here the first two features. Both rows have the same values there. All other boxes keep changing. On the right is the label for each row. The labels often differ, so this K is a poor explanation.",
    "Bottom right: the classifier f as a closed box. Gold balls fly into it: the explainer may only ask for labels of inputs it chooses. Meanwhile the highlighted K moves over different features while the algorithm searches. At the end K is mint and the two labels agree almost every time.",
    "The chart at the bottom. Left to right: how many features K may contain. Up: relevance, the probability that the two labels agree. The mint curve is the spectral explainer of this paper, the pink one a greedy search. The gap grows with the size of K. The curves are drawings.",
    "Inside the frame: the assumptions behind the guarantee, features that are independent of each other and discrete. Outside: correlated features, which is the normal case in real data."
  ],
  parts: [
    ["TOY EXAMPLE · TWO RANDOM INPUTS THAT AGREE ON K", "x and x′ are sampled independently from the input distribution, then forced to share their values on the features in K.", 0],
    ["K = first two features: labels often differ", "A bad K. Fixing these features leaves the label open, so they do not determine the classifier's behaviour.", 0],
    ["label 0", "The classifier's output for that row. Agreement of the two labels is the event being counted.", 0],
    ["CLASSIFIER · QUERIES ONLY", "Membership queries: the explainer picks an input and gets f's label. No weights, no gradients, no training data needed.", 1],
    ["K found: labels agree almost always", "The maximally relevant set of the allowed size. It comes with a PAC guarantee: with high probability its relevance is close to the best possible.", 1],
    ["RELEVANCE", "The probability that f gives two random inputs the same label, given they agree on K. 1 means K fully determines f.", 2],
    ["EXPLANATION SIZE k", "The limit on how many features K may contain.", 2],
    ["greedy / spectral", "Greedy adds one best feature at a time. Spectral is this paper's method, based on the Fourier expansion of f.", 2]
  ],
  asks: [
    ["What does Fourier analysis mean for a classifier?", "Any function on discrete inputs can be written as a sum of basis functions, each depending on one subset of features. The weights say how much f depends on each subset. Finding the few features with large weight is called junta learning. The explainer estimates these weights from queries."],
    ["Why does greedy fail for larger K?", "Take XOR of two features. Each one alone tells you nothing about the label, so greedy has no reason to pick either. Together they decide it. The Fourier weights see such joint effects directly."],
    ["How is this different from a local explanation?", "A local explanation is about one input. This is one set of features for the whole input distribution: the model's overall behaviour, in the paper's words."]
  ],
  gaps: "the datasets, the classifiers, how many queries are needed in practice, and all numbers."
}

});

RUSH.context({

"151253": {
  plain: "This is about models for tabular data, not LLMs. A small decision tree can be read by a person from top to bottom, but on hard data it loses accuracy against a big ensemble such as gradient boosting. The idea here: let a small tree answer only the cases it handles well and pass the others on. First to a second small tree, and last to a black box. Most inputs then get a readable decision.",
  beats: [
    "The mint shape is one sparse decision tree: a few yes/no questions, a few leaves. Dots stream in from the left: the samples. Each one drops out below the tree with a prediction. Mint dots are right, pink dots are wrong. One tree has to answer everything, so it makes errors on the hard cases.",
    "Now there are three stations in a row. Tree 1 predicts for most samples, and they drop out below it. The gold dots move on along \"defer\" to tree 2, which predicts a small part. What tree 2 also defers ends in the grey box on the right, a black-box model, which takes the rest.",
    "The same pipeline with the result label under it: the accuracy of the whole chain equals that of a complex tree ensemble, and most samples leave at tree 1 or tree 2, where the decision is a short readable path.",
    "Inside the frame: tabular problems where one tree is not enough. Outside, in red: how large the deferred share is on each dataset. The abstract has no numbers at all."
  ],
  parts: [
    ["SPARSE TREE 1", "A decision tree with few nodes, optimized with care. The explanation of a prediction is the path from root to leaf.", 0],
    ["all samples: some wrong", "The baseline: one tree must predict for every input, also for those it cannot separate well.", 0],
    ["defer", "A third option besides the classes: do not answer, pass the sample on. I read it as an extra outcome of the tree itself. The abstract does not say how it is decided.", 1],
    ["SPARSE TREE 2", "A second small tree. It only gets the samples the first one deferred.", 1],
    ["BLACK BOX", "The last stage: a complex model with no readable form. The abstract compares against complex tree-based ensembles.", 1],
    ["most samples: predicted here", "The interpretable share. For these inputs you can state the exact rule that gave the answer.", 1],
    ["a small part / the rest", "What reaches tree 2, and what reaches the black box. The proportions in the film are invented.", 1],
    ["ACCURACY = COMPLEX ENSEMBLE · MOST PREDICTIONS READABLE", "The claim: no accuracy is lost against the ensemble, and only a minority of predictions are opaque.", 2]
  ],
  asks: [
    ["How is this different from a cascade by confidence?", "In a normal cascade you threshold a confidence score. Here deferring is part of the model class: each tree predicts for most samples and defers a few. The abstract mentions several training techniques that keep the trees simple, without detail."],
    ["Is there a link to LLM interpretability?", "Only as a pattern: explain the easy majority of cases with a simple readable model and admit which cases are left to the opaque one. It is like reporting how much of a behaviour a circuit explains and what is left over."],
    ["What should I ask before trusting it?", "Which inputs are deferred. If the hard and important cases all go to the black box, the readable part covers only the cases where nobody needed an explanation."]
  ],
  gaps: "the share deferred at each stage, the datasets, the black box used, and the training method."
},

"152118": {
  plain: "This is a theory paper on clustering. There are no neural networks in it. k-means puts points into k groups around k centres. The groups are easy to compute but hard to describe. Explainable k-means instead demands that the clustering is a small decision tree with one threshold on one feature per node. The paper proves how much worse such a tree must be in the worst case, when distance is measured in an ℓp norm.",
  beats: [
    "Three clouds of dots: data points in two dimensions, coloured by their k-means cluster. The pink lines are the borders between the clusters. A k-means border is the line halfway between two centres, so it is slanted. To say on which side a point lies you need a weighted sum of all features.",
    "The mint lines are the replacement: one horizontal cut at height a, then one vertical cut at position b. On the right is the same thing as a tree. First question: is x₂ below a? Then cluster 3. If not: is x₁ below b? Then cluster 1, else cluster 2. Every cluster is now a short list of thresholds.",
    "The big symbol is the main result for a tree with exactly k leaves and p at least 2: the k-means cost of the tree clustering is at most about k times the best possible cost. The small mint line below says what you gain with a few extra leaves: the factor falls from about k to a power of log k.",
    "Inside the frame: proofs of upper bounds and nearly matching lower bounds. Outside: real datasets. These are worst-case statements. On typical data the loss can be far smaller, and the paper does not measure it."
  ],
  parts: [
    ["TOY EXAMPLE · k = 3 CLUSTERS", "Made-up 2D points. k is the number of clusters asked for.", 0],
    ["slanted borders", "The cluster boundaries of plain k-means. Each depends on all coordinates at once.", 0],
    ["x₂ ≤ a ?", "A node of the threshold tree: compare one feature with one number. This is the only question a node may ask.", 1],
    ["cluster 3", "A leaf of the tree. All points that reach it form one cluster.", 1],
    ["Õ(k)", "Grows like k, up to logarithmic factors. The tilde hides those factors.", 2],
    ["PRICE OF EXPLAINABILITY", "The worst-case ratio: cost of the best tree clustering divided by cost of the best unrestricted clustering. Also called competitive ratio.", 2],
    ["k LEAVES · ℓp NORM, p ≥ 2", "The setting of the bound. ℓp is the distance used in the cost: p = 2 is the usual Euclidean distance, p = 1 is the sum of coordinate differences.", 2],
    ["(1+δ)k leaves: Õ(1/δ · log^(2+2/p−2/p²) k)", "Allow slightly more leaves than clusters, a fraction δ more. Then the price is only polylogarithmic in k.", 2]
  ],
  asks: [
    ["Why must a tree be worse at all?", "A cut on one feature cannot follow a slanted border. Some points end on the wrong side, far from their centre, and their squared distance adds to the cost. With many clusters in bad positions these errors pile up."],
    ["Why do extra leaves help so much?", "With exactly k leaves each cluster must be one box. With more leaves a cluster can be the union of several boxes, so a cut that would split a cluster badly is no longer fatal."],
    ["What changes for p below 2?", "The price also grows with the dimension d, and the paper shows this cannot be avoided unless the tree has on the order of k squared leaves."]
  ],
  gaps: "any experiment. How the algorithms choose the cuts is also not in the abstract."
},

"153015": {
  plain: "This is about tree ensembles on tabular data (random forests, gradient boosting), not neural networks. A counterfactual explanation is the nearest input that gets a different decision. For a tree ensemble this is a geometry problem: the model's output is constant inside boxes, so you look for the nearest box with the other label. The paper turns the model into such boxes once and then answers each query exactly and fast.",
  beats: [
    "The picture is the input space with two features. Every rectangle is a region where the ensemble gives one answer: pink is denied, mint is approved. The white dot x is one applicant, inside a pink box. The counterfactual for x is the closest point that lies in a mint box.",
    "The gold circle around x is the search radius: the distance to the best mint box found so far. It shrinks as closer boxes are found. A mint box that lies fully outside the circle cannot win, so it is marked \"pruned\" and never examined. That is branch and bound. A KD-tree stores the boxes so that far groups are skipped together.",
    "The gold arrow goes from x straight up to the edge of the upper mint box: the nearest approved point. This is the exact optimum, and the search returns a certificate that no closer one exists. The number on the right is the time per query: milliseconds.",
    "Inside the frame: tree ensembles, on several real datasets. Outside: neural networks, which are not constant on boxes. The caption notes the open cost: the one-time step that builds the boxes."
  ],
  parts: [
    ["FEATURE 1 · TOY EXAMPLE", "The horizontal axis is one input feature, the vertical axis a second one. Real data has many features, so boxes become hyperrectangles.", 0],
    ["denied / approved", "The two labels of the classifier. Each box has one label.", 0],
    ["x: denied", "The query: one input and its current decision.", 0],
    ["pruned", "A box of the other label that is provably farther than the best candidate. Skipped without computing its exact distance.", 1],
    ["nearest approved point", "The optimal counterfactual: the projection of x onto the nearest box with the other label, under the chosen distance.", 2],
    ["~ms", "Query latency after preprocessing. Reported as orders of magnitude faster than exact solvers that start from zero for each query.", 2],
    ["tree ensembles · several real datasets", "The method relies on the fact that any tree ensemble equals a partition of space into labelled boxes.", 3]
  ],
  asks: [
    ["Why is a tree ensemble constant on boxes?", "Every tree splits on \"feature below threshold\". Take all thresholds of all trees together. They cut space into a grid of cells, and inside one cell every tree gives the same leaf, so the sum is constant."],
    ["What is the \"map\" in counterfactual map?", "For every possible input, the answer to \"which box is my nearest other-label box\". Inputs that share the same answer form a region, a generalized Voronoi cell. So recourse is described for the whole space, not for one query."],
    ["How does this differ from other counterfactual methods?", "Heuristic methods return a nearby point with no proof it is the nearest. Exact methods use mixed-integer programming and take long for every query. This one is exact and amortized: pay once, then each query is cheap."]
  ],
  gaps: "the number of boxes for a real ensemble, the preprocessing time, and which datasets."
},

"153775": {
  plain: "This is theory about attribution methods for any model, not LLM internals. SHAP, LIME and others give each input a number for \"how much it caused the prediction\", and they often disagree. The paper writes down four properties a causal explanation should have, and proves that no method can have all four unless it is given causal assumptions. Then it defines a new attribution that has all four when a causal model is supplied.",
  beats: [
    "Two bars for the same feature and the same prediction. SHAP gives it positive credit, the bar goes right. LIME gives it negative credit, the bar goes left. This is the disagreement problem. Without a definition of the right answer you cannot say who is wrong. The bars are a toy example.",
    "A table appears. Columns D1 to D4 are the four desiderata, the properties the authors require. Rows are methods. The question marks stand for the check of each method against each property. The red text is the outcome for both rows: not all four hold. The film does not show which ones fail.",
    "The pink box is the impossibility theorem. Below it a new row: counterfactual Shapley, with four mint dots, all four hold. The small gold graph on its left is the price: the method takes a causal model of the variables as extra input.",
    "The mint interval at the bottom: from data the new values usually cannot be computed exactly. The algorithm gives a lower and an upper bound. Inside the frame: theory and small experiments. Outside: large real models."
  ],
  parts: [
    ["TOY EXAMPLE · CREDIT FOR ONE FEATURE", "The attribution number one method gives to one input variable. Sign and size are invented.", 0],
    ["SHAP / LIME", "Two standard attribution methods. SHAP averages marginal contributions over feature subsets. LIME fits a small linear model around the input.", 0],
    ["FOUR CAUSAL DESIDERATA", "Four formal requirements for methods that assign numeric credit, taken from cognitive science, law and philosophy. The abstract does not list them.", 1],
    ["not all four", "The paper's finding for all earlier methods, SHAP and LIME included.", 1],
    ["THEOREM: IMPOSSIBLE WITHOUT CAUSAL ASSUMPTIONS", "The Explanatory Impossibility Theorem: no method that sees only the model and the data can satisfy all four.", 2],
    ["counterfactual Shapley", "The new attribution. A Shapley-style average of a counterfactual quantity the authors call the natural total effect.", 2],
    ["+ causal model", "A graph that says which variable influences which. It is an assumption supplied by the user, not learned from the model.", 2],
    ["value lies in tight bounds", "The algorithm returns an interval that must contain the true value, and no narrower interval is possible from the given information.", 3]
  ],
  asks: [
    ["Why can no method work without causal assumptions?", "The same data and the same model fit several causal stories. If age causes income, or income only correlates with age, the fair credit differs. A method that sees only the model and the data cannot tell these apart."],
    ["Why bounds and not one number?", "Counterfactual quantities ask what would have happened to this same individual. Observational data often does not fix that, even with the graph. So the honest output is a range."],
    ["Does this matter inside an LLM?", "There you have an advantage: you can intervene on any activation, so the causal structure is known. The paper is about input features in the world, where you cannot intervene freely."]
  ],
  gaps: "what the four desiderata are, the definition of the natural total effect, and what the experiments use."
},

"154322": {
  plain: "A neural operator is a network for physics problems. Its input is a whole function, such as a temperature field, sampled on a grid, and the same network works on a coarse or a fine grid. FastSHAP is a way to get Shapley attributions in one forward pass by training a second network, the explainer. But that explainer is tied to one input size. OperatorSHAP makes the explainer work on any grid too.",
  beats: [
    "The wavy line on top is the input function. Below it are two samplings of it. The row of 8 cells is a coarse grid, with a FastSHAP attribution in violet: brighter cells matter more for the operator's output. The row of 24 cells is a finer grid of the same function. It stays empty: the explainer was trained for 8 inputs and cannot be applied.",
    "The mint curve is the new object: an attribution density. It is a function over the same domain as the input, not a list of numbers per grid cell. To get the value for a cell you read the density over that cell. The 8-cell row is now filled from the curve.",
    "The 24-cell row lights up as well, from the same curve, with no retraining. The pattern is the same as in the coarse row, only sharper. The abstract reports that these values agree with ordinary discrete Shapley estimates at each resolution.",
    "Inside the frame: neural operators at several resolutions. Outside: how close the values are to exact Shapley values. The abstract gives no numbers and does not name the operators or the equations."
  ],
  parts: [
    ["INPUT FUNCTION", "What a neural operator takes in: a function over space or time, for example an initial condition of a PDE.", 0],
    ["GRID OF 8 POINTS", "One discretization of the input function. Each cell is one sample point, and one \"player\" for Shapley values.", 0],
    ["FASTSHAP, TRAINED ON 8 POINTS", "FastSHAP: an explainer network trained to output all Shapley values at once. Its output size is fixed at training time.", 0],
    ["24 POINTS: EXPLAINER DOES NOT APPLY", "A finer grid has 24 players. A network with 8 outputs has nothing to say about them.", 0],
    ["attribution density", "The explainer's output in OperatorSHAP: importance per unit of the domain. Integrate it over a region to get that region's attribution.", 1],
    ["Shapley values for a continuum of players", "Aumann-Shapley values: the extension of Shapley values to infinitely many, infinitely small players. Here each point of the domain is a player.", 1],
    ["24 POINTS: SAME EXPLAINER, NO RETRAINING", "The same learned density, read out on a different grid.", 2]
  ],
  asks: [
    ["Do I know Aumann-Shapley from somewhere?", "Yes. Integrated Gradients is the Aumann-Shapley value applied to a network's input features. So this paper stands to FastSHAP as Integrated Gradients stands to discrete Shapley values, but with a trained explainer."],
    ["How is the explainer trained without true Shapley values?", "FastSHAP trains with a weighted least-squares loss over random feature subsets. Its minimum is the Shapley value, so no ground truth is needed. The abstract says OperatorSHAP is a grid-agnostic version of this. The details are not given."],
    ["Is this relevant to LLMs?", "Not directly. The nearest analogy is an attribution method that gives consistent answers when the same text is tokenized more finely."]
  ],
  gaps: "which neural operators and PDEs, the explainer architecture, and how large the agreement is."
},

"154335": {
  plain: "This is about feature attribution for any model, not LLM internals. SHAP is popular because Shapley values are the only attribution that satisfies a certain list of axioms. But the exact computation needs every subset of features, so in practice people use random sampling and get noisy results. ESENSC is a different rule: a fixed formula, no randomness, cost linear in the number of features, with its own shorter list of axioms.",
  beats: [
    "A chart. Left to right: the number of input features. Up: the compute needed for the attribution. The pink curve is exact SHAP. It explodes, because each added feature doubles the number of subsets. The pink line under the chart is what people do about it, and its price.",
    "On the right, three gold labels: the axioms that define ESENSC. An arrow leads down to the outcome. If you ask for these properties and a limit on compute, one closed-form rule is left. The same model and input always give the same numbers.",
    "Back to the chart. The mint line is ESENSC: it rises as a straight line. The text on the right is the empirical claim: compared with sampling-based SHAP approximations, ESENSC is closer to exact SHAP and agrees better on the ranking of the features.",
    "Inside the frame: neural networks and XGBoost models. Outside: inputs where the axioms that ESENSC gives up make a difference. The caption says it plainly: this is not SHAP, it is a cheaper rule that often lands near it."
  ],
  parts: [
    ["NUMBER OF FEATURES", "How many inputs the explained model has. Each feature gets one attribution value.", 0],
    ["COMPUTE COST", "Roughly the number of model evaluations needed for one explanation. The curves are schematic.", 0],
    ["exact SHAP", "The true Shapley values. They need the model's output for every subset of features, which is exponential.", 0],
    ["sampling: cheaper, but noisy rankings", "KernelSHAP and similar methods evaluate a random sample of subsets. Two runs can order the features differently.", 0],
    ["efficiency", "The attributions add up exactly to the prediction minus the baseline prediction.", 1],
    ["null player", "A feature that never changes the output gets zero.", 1],
    ["restricted marginality", "Marginality ties a feature's credit to how much the output changes when it is added. ESENSC keeps this only in a limited form. The abstract does not say which.", 1],
    ["closed form · deterministic", "A formula with no sampling inside. That removes the run-to-run variation of sampled SHAP.", 1]
  ],
  asks: [
    ["How can it be linear and still close to SHAP?", "The abstract gives no formula. My guess from the name: in game theory, ES and ENSC are two classic rules that use only three kinds of evaluations: each feature alone, all features, and all but one. That is about two model calls per feature."],
    ["What do I lose against real Shapley values?", "If only single features and all-but-one sets are evaluated, an interaction among a middle-sized group of features is never seen. The abstract says attribution patterns are closely replicated in its tests, not that they are equal."],
    ["When would I use this?", "When there are too many features for exact SHAP and you need the same answer on every run. Another paper in this set, on explanation multiplicity in SHAP, shows why run-to-run noise in sampled SHAP is a real problem."]
  ],
  gaps: "what ESENSC stands for, the formula, the restricted axiom, the datasets, and the size of the gains."
},

"155303": {
  plain: "This is causal attribution for models on tabular data, used in fairness audits, not LLM internals. The question: a cause X, for example a protected attribute, changes a prediction Y through several in-between variables, the mediators. How much of the effect goes through each one? Earlier Shapley-style methods give zero to a route that passes through two mediators in a row. PE-SHAP fixes that.",
  beats: [
    "A small causal graph. Left: cause X. Right: outcome Y. Between them two routes. The upper one is a chain through M1 and then M2. The lower one goes through M3 alone. The gold pulse runs along the chain. The pink label is the flaw of earlier methods: this chain gets credit 0 although the effect really flows through it.",
    "The new measurement, one mediator at a time. First M1 gets a cross: it is held fixed, so nothing can pass through it. The effect that still arrives at Y is measured, here through M3. Then M3 is blocked and the chain carries the effect. The credit of a mediator is how much effect is lost when its route is blocked.",
    "Right: one stacked bar for one sample. The three segments are the credits of M1, M2 and M3. Together they are exactly as long as the mint line below: the total mediated effect for this sample. The grey text says what you get when you average over all samples: a classical quantity, the natural indirect effect.",
    "Inside the frame: synthetic causal models with known answers, and two fairness datasets, German Credit and COMPAS. Outside: models where the mediator effects do not add up, which is where the match with path-specific effects breaks."
  ],
  parts: [
    ["TOY EXAMPLE · M = MEDIATOR, A VARIABLE ON THE WAY", "A structural causal model (SCM): variables and arrows saying which one influences which. The graph is assumed known.", 0],
    ["cause X / outcome Y", "X is the variable whose influence is audited. Y is the model's prediction or the decision.", 0],
    ["chain X → M1 → M2 → Y: credit 0", "A chain-mediated path: X changes M1, M1 changes M2, M2 changes Y. Earlier path-wise Shapley methods assign it nothing.", 0],
    ["block one route, measure the drop", "The portion-eliminated effect, the PE in the name: the part of X's effect on Y that vanishes when one mediator is held fixed.", 1],
    ["ONE SAMPLE · SCHEMATIC SHARES", "The decomposition holds for each individual, not only on average. The segment sizes are invented.", 2],
    ["= total mediated effect", "All of X's effect on Y that passes through mediators, for this sample. The per-mediator values add up to it.", 2],
    ["averaged over samples: natural indirect effect", "The standard population-level measure from mediation analysis. PE-SHAP values aggregate to it.", 2]
  ],
  asks: [
    ["What is this in LLM terms?", "Path patching. X is a clean-versus-corrupted input, the mediators are components, and you ask how much of the effect on the logit flows through each path. Blocking a mediator is like freezing a head to its clean activation."],
    ["What is additive separability?", "The outcome is a sum of separate terms, one per mediator route, with no products between them. Only then do the PE-SHAP values equal the classical path-specific effects. With interactions they still sum up correctly, but a single value has a less clean meaning."],
    ["Why does this matter for fairness?", "Some routes are seen as acceptable and some not. An effect of a protected attribute through qualifications may be allowed, a direct one is not. You need the split by route to judge."]
  ],
  gaps: "how \"blocking\" is defined formally, who supplies the causal graph for the real datasets, and all results."
}

});
