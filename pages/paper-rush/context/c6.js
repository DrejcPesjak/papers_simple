"use strict";
/* Group 6: the words beside the films of scenes/g6.js. See SCENES.md, "The words beside the film". */
RUSH.context({

"150568": {
  plain: "This is theory about neural networks in general, not about one LLM. You can change the weights of a network so that the input-output function stays exactly the same but the hidden activations look different. Such a change is a parameter symmetry. The paper works out what these symmetries do to the hidden activations, and so when comparing two networks by their representations (CKA, RSA) tells you something about the computation and when it does not.",
  beats: [
    "Two point clouds. Each cloud is a schematic of the hidden-layer activations of one network over many inputs: the shape of the cloud is the \"representational geometry\". At the start A and B look the same. The gold ball is one parameter symmetry applied to the weights of B. The output of B does not change (SAME FUNCTION), but its cloud spreads out.",
    "Close-up on network B. The paper says every known symmetry changes the features in only three ways. SCALING: the main cloud is stretched or shrunk. DUPLICATION: a copy of existing features appears as a new clump. ADDITION: an extra clump appears that the output does not use. The clumps are a drawing of the idea, not data.",
    "Mint is the part of the geometry that is tied to the task. In B the two small clumps are the part added by symmetry. The bar on top is a similarity score between A and B from 0 to 1. First it falls, although the function is the same. Then the features are weighted by how much the output depends on them, the extra clumps fade, and the score comes back.",
    "Inside the frame: a mathematical result for the symmetries that are already known. Outside: symmetries nobody has listed yet, and any measurement on large trained models. The abstract reports none."
  ],
  parts: [
    ["NETWORK A · HIDDEN LAYER", "Activations of one hidden layer, drawn as a cloud. Which network and layer does not matter: the result is a proof, the cloud is an illustration.", 0],
    ["SAME FUNCTION", "For every input, A and B give exactly the same output. Only the weights and the hidden activations differ.", 0],
    ["parameter symmetry", "A change of the weights that keeps the function. Textbook case for ReLU: multiply the weights into a neuron by 2 and the weights out of it by one half.", 0],
    ["SCALING", "The first primitive: a feature is made larger or smaller in the hidden layer, and the next layer undoes it.", 1],
    ["DUPLICATION", "The second primitive: one feature is stored in several units. The next layer shares its weight between the copies.", 1],
    ["ADDITION", "The third primitive: something is added to the representation that the next layer cancels. The abstract only gives the name; this is my reading.", 1],
    ["SIMILARITY A ↔ B", "A representational similarity score such as CKA or RSA: 1 means the same geometry. The abstract gives bounds on it but does not name one measure.", 2],
    ["PRIVILEGED GEOMETRY: WEIGHT FEATURES BY IMPORTANCE", "A way to compare representations where each feature counts by its importance for the computation. Then the symmetry noise drops out.", 2]
  ],
  asks: [
    ["Why should I care in LLM interpretability?", "When you say \"two models have similar representations\" with CKA, or compare SAE features across models, part of the difference can come from symmetry and not from computation. This paper says how large that part can get: arbitrarily large."],
    ["Is this the same as the rotation freedom of the residual stream?", "It is the same family of problem. Rotating the residual basis and undoing it in every read and write is also a parameter symmetry. The abstract does not say which symmetries are in its list."],
    ["How do I compute the privileged geometry?", "The abstract only says features are weighted by their computational importance. A natural guess is weighting by the outgoing weights or by gradients, but that is my guess."]
  ],
  gaps: "the list of symmetries covered, the exact formula of the descriptor and of the privileged geometry, and which similarity measures the bounds hold for."
},

"151520": {
  plain: "This is explainable AI for image classifiers (CNNs and vision transformers), not LLM internals. Grad-CAM and its relatives make a heat map by adding up all feature maps of a late layer, each with a weight. This paper does not add up. It searches for a small set of internal units that is enough to keep the prediction, by deleting units and re-running the model, and draws only those.",
  beats: [
    "Right: a grid of internal units of one image classifier. In a CNN one unit is one feature map (one channel) of a late layer; in a ViT it is one patch token. Left: the heat map over the input image that a CAM method builds from all of them. The violet balls show every unit adding its part. The result is one wide pink blur.",
    "Close-up on the units. DD-CAM switches units off and runs the classifier head again. If the prediction is still class A, the unit stays off (dark red cell). It repeats until removing any one more unit would change the prediction. The four bright cells are what is left.",
    "Left: the heat map drawn from only the units that are left. It is one compact region. Right: the two headline numbers. On ImageNet the method wins 13 of 18 comparison cells against 13 other methods. On chest X-rays with boxes drawn by doctors, overlap with the box (IoU) is 45% higher than the best baseline.",
    "Inside the frame: what was tested. Outside: the set is not proven to be the smallest possible one, and nothing was tried outside vision."
  ],
  parts: [
    ["INPUT IMAGE", "The image being classified. The heat map is laid over it: one cell per image region.", 0],
    ["CAM · ALL UNITS", "Class Activation Mapping: heat map = weighted sum of all feature maps of a late layer. Grad-CAM takes the weights from gradients.", 0],
    ["INTERNAL UNITS · TOY EXAMPLE", "24 cells stand in for the feature maps of a CNN or the patch tokens of a ViT. Real layers have hundreds.", 0],
    ["prediction: class A", "The class the model predicts with all units on. The search must keep this prediction fixed.", 0],
    ["1-MINIMAL SUFFICIENT SET", "Sufficient: these units alone keep the prediction. 1-minimal: take away any single one and the prediction changes.", 1],
    ["DD-CAM · ONE REGION", "DD is delta debugging, a software method that shrinks a failing input until every remaining piece is needed. The map shows only the kept units.", 2],
    ["13 / 18", "Faithfulness is measured with several metrics, grouped, on several architectures. That gives 18 cells. DD-CAM is best in 13.", 2],
    ["+45% IoU", "Intersection over union between the highlighted region and the doctor's bounding box, relative to the strongest baseline, on NIH ChestX-ray14.", 2]
  ],
  asks: [
    ["How is this different from ablation or patching?", "It is ablation, used as a search. You do not ask \"how much does unit 7 matter\". You ask \"which small group of units still gives the same class\". It is close to pruning a circuit down to a sufficient subgraph."],
    ["Why two procedures?", "With global average pooling and one linear layer each unit adds to the class score on its own, so you can drop them one by one. With several layers or attention, units interact, so the method splits the set into halves and recurses, as delta debugging does."],
    ["Why \"gradient-free\"?", "It only needs forward passes of the model with some units removed. No backward pass, so no noisy or saturated gradients."]
  ],
  gaps: "how a unit is \"removed\" (zero, mean, or other), which eight models, which layer, and how many forward passes one image costs."
},

"155957": {
  plain: "This is about image classifiers (CNNs), not LLMs. A backdoored model behaves normally, but a small trigger pattern in the image makes it output the class the attacker chose. The paper asks where in the network the backdoor lives. Its answer: to a large part in the BatchNorm layers. So it recomputes the BatchNorm statistics at test time, with no training, and the backdoor stops working.",
  beats: [
    "The glass slabs are the layers of one CNN classifier, bottom to top. The four columns are parts of one input image: three normal regions (px) and one region that holds the trigger (trig). Light runs up. The pink trigger column wins and the output is the attacker's class.",
    "Two of the slabs are BatchNorm layers, lit pink. The paper's theory says the trigger information is stored there: in the learned scale and shift of each channel and in the stored mean and variance. The bright nodes mark the trigger signal at those layers. This stays true even when the attacker fine-tuned all weights.",
    "The gold ball is the defense. At inference the stored mean and variance are thrown away and computed again from the features of the incoming batch. The BatchNorm slabs turn mint, the trigger column goes pale, and the output is the true class. Bars on the right: share of triggered inputs that reach the attacker's class, before and after.",
    "Inside the frame: CNNs with BatchNorm and eleven known attacks. Outside: models with LayerNorm, such as transformers, and an attacker who knows this defense and trains against it."
  ],
  parts: [
    ["CNN CLASSIFIER · SCHEMATIC", "A stack of layers standing in for the tested image classifiers. The abstract does not name the architectures.", 0],
    ["trig", "The trigger: a small pattern, often hard to see, that the attacker put on the image. The model learned it from poisoned training data.", 0],
    ["attacker's class", "The label the attacker wants. A backdoor is \"successful\" when a triggered image gets this label.", 0],
    ["BATCHNORM", "A layer that, per channel, subtracts a stored mean, divides by a stored standard deviation, then applies a learned scale and shift.", 1],
    ["trigger signal", "The part of the activation that carries \"the trigger is present\". The theory says BatchNorm's parameters and statistics pass it on to the prediction.", 1],
    ["re-estimate BN statistics", "Replace the stored (running) mean and variance by the ones measured on the test batch. No weight is trained.", 2],
    ["ATTACK SUCCESS RATE", "Percent of triggered test images classified as the attacker's class. 100% with the backdoor, 1% after the fix.", 2],
    ["NO RETRAINING", "The defense needs no clean training set and no gradient step. Accuracy on clean images is kept, the abstract says.", 2]
  ],
  asks: [
    ["Why would new statistics remove the trigger?", "The stored statistics were formed on poisoned training data, so the normalisation is tuned to let the trigger pattern through. Statistics from the current batch shift the scale, and the trigger no longer stands out. This is my reading; the proof is in the paper."],
    ["Where is the interpretability?", "Two places. The paper localises a behaviour to one type of layer, like you localise a circuit. And it shows that backdoors can also bend saliency maps, and that the same fix restores them."],
    ["Does this say anything about LLMs?", "Not directly. Transformers use LayerNorm, which has no stored batch statistics, so this defense has nothing to re-estimate there."]
  ],
  gaps: "which CNNs and datasets, how large the test batch must be, and whether it may contain triggered images."
},

"150573": {
  plain: "This is a forecasting network for the ocean, not an LLM. It predicts how much heat is stored in the upper ocean, which warns of marine heatwaves. It is built as a concept bottleneck model: all information must pass through a small layer where each unit is trained to equal a named physical quantity. The new part is one extra unit with no name and no label, for the physics the named ones miss.",
  beats: [
    "Left: the input, maps of the ocean state. In the middle the concept layer: four bars, each one unit, bar length is its value. Three are physics quantities, one is called free and is empty for now. Right: the forecast, computed only from the four bars. So you can ask which bar drove a forecast.",
    "The three mint units are prescribed: they get their own training targets, computed from fluid dynamics formulas. The violet free unit gets no target; it is trained only through the forecast loss. Its bar fills in. This mix of labeled and unlabeled units is what the paper calls mixed supervision.",
    "Below, two small charts. Each line is one training run with a different random start (5 seeds). The four positions on the x-axis are the four concepts, height is the value the run learned. Pink, left: the baselines, where runs disagree. Mint, right: OceanCBM, where all five lines lie on top of each other. The lines are schematic.",
    "Inside the frame: one target variable and an ensemble of initialisations. Outside: other ocean variables, and what the free concept means physically. Forecast skill is about the same as the benchmarks, not better."
  ],
  parts: [
    ["INPUT FIELDS", "Gridded ocean data over space and time. The abstract does not list the variables.", 0],
    ["CONCEPT LAYER", "The bottleneck. Everything the forecast uses must be written in these few units.", 0],
    ["MIXED LAYER HEAT CONTENT", "The mixed layer is the top layer of the sea that wind keeps stirred. Its heat content is how much heat it stores. This is the target.", 0],
    ["PRESCRIBED · FROM FLUID DYNAMICS", "Concepts chosen by the authors from ocean physics and supervised with computed values. \"physics 1-3\" are placeholders; the abstract does not name them.", 1],
    ["FREE · UNSUPERVISED", "One concept unit with no label. It can carry whatever else helps the forecast.", 1],
    ["5 SEEDS · CONCEPT VALUES · SCHEMATIC", "The same model trained five times. If the concept units end at the same values each time, the learned mechanism is stable.", 2],
    ["PREDICTION-ONLY / PRESCRIPTION-ONLY", "Two baselines. As I read the names: one trained only on the forecast, one with only labeled concepts and no free one.", 2],
    ["MIXED SUPERVISION (OCEANCBM)", "Labeled physics concepts plus the free concept, trained together. The paper's model.", 2]
  ],
  asks: [
    ["How does a concept bottleneck relate to a probe or an SAE?", "A probe looks for a concept after training. An SAE discovers features after training. A CBM fixes the concepts before training and forces the model to use them. The free unit is a small step back towards discovery."],
    ["Why does one free unit make the others more stable?", "Without it, anything the named concepts cannot express must be hidden inside them, and each seed hides it differently. The free unit gives that leftover a place. The abstract says it regularises the concept predictions."],
    ["Why \"mechanistic\" in the title?", "Here it means: you can read which physical process drove a forecast. It is not circuit analysis of a trained network."]
  ],
  gaps: "which physical concepts are prescribed, the network architecture, the data source, and how consistency across seeds is scored."
}

});

RUSH.context({

"152919": {
  plain: "Some tools judge a trained network by looking only at its weight matrices, with no data. The best known come from random matrix theory (RMT): take one layer's weight matrix, look at the spectrum of its singular values, and compute a score. A score in a certain range is said to mean a well-trained layer. This paper builds models that behave the same but get very different scores. So the score does not measure quality.",
  beats: [
    "Left: the glass slabs are the layers of one pretrained network, the columns are inputs (x), light runs up to the output. Right: one horizontal bar per layer, at the height of its slab. Bar length is that layer's data-free score, computed from its weight matrix alone. The mint band is the range that is said to mean \"good layer\". All six bars end inside it.",
    "Two layers are lit gold: the robust layers. It is a known effect that some layers of a trained network can be set back to random values and the accuracy stays. The gold ball does exactly that to these two. Light runs up again in mint and the output is the same.",
    "Now look at the bars of the two re-randomised layers. They turn pink and jump out of the mint band, and they keep moving: the score can be made almost anything. The other four bars stay. The model on the left still gives the same output. The bar lengths are schematic.",
    "Inside the frame: metrics from random matrix theory, on several architectures and sizes. Outside: metrics that use data, and the critical layers, which cannot be re-randomised without breaking the model."
  ],
  parts: [
    ["x", "An input to the network. The model type is left open; the abstract says \"a range of architectures and scales\".", 0],
    ["DATA-FREE SCORE PER LAYER", "A number computed from one weight matrix only, for example how fast its singular values fall off. No input is ever run through the model.", 0],
    ["'GOOD' RANGE", "The interval of the score that earlier work links to good generalisation. Used to choose layers to compress or to tune training.", 0],
    ["ROBUST LAYERS", "Layers you can re-initialise (back to their start values) or re-randomise (new random values) with no change in behaviour. The opposite are critical layers.", 1],
    ["re-randomise", "Overwrite the weights of the robust layers with random values. The paper checks that the model output stays the same in practice.", 1],
    ["same output ✓", "\"Functionally indistinguishable\": on data the new model behaves like the old one. It is an empirical match, not a proof of equality.", 1],
    ["SAME FUNCTION · ARBITRARY SCORE", "The result. Two models you cannot tell apart by behaviour have very different RMT scores, so the score cannot be a measure of quality.", 2]
  ],
  asks: [
    ["What is a random matrix theory metric, concretely?", "You compare the singular value spectrum of a trained weight matrix with the spectrum a purely random matrix would have. How far and in which shape it differs, for example a heavy tail, becomes the score."],
    ["What does this mean for weight-based interpretability?", "A statement about a weight matrix alone is weak evidence. If the rest of the network does not depend on that layer, the matrix can be anything. You need data, or the path to the output, to know if a layer matters."],
    ["Why are pretrained models then so often in the good range?", "The abstract says this depends in part on the initialisation. So the range partly reflects how weights are initialised, not only what training did."]
  ],
  gaps: "which RMT metrics, which models, and how \"functionally indistinguishable\" is measured."
},

"152977": {
  plain: "You train a linear probe on a hidden state. But the hidden coordinates are not unique: another model can compute the same output with the hidden space stretched or shifted. The paper says a probe family should give the same answers in all such equivalent models. From this rule it derives which probe families are allowed: linear probes are the first level, degree-2 (quadratic) probes the second, and so on.",
  beats: [
    "Each dot is the final-layer hidden state for one input, drawn in two dimensions. Blue dots in the middle are one class, the violet ring around them is the other. This is a made-up example. The pink sheet is the decision boundary of a linear probe. No flat cut can put the blue dots on one side and the ring on the other.",
    "Right: model B. It has the same outputs as model A, but its hidden coordinates went through an affine map: a linear map plus a shift (the gold ball). Its unembedding undoes the map. The ring is now a tilted ellipse. A probe family is \"coordinate-stable\" if what it can detect in A it can also detect in B.",
    "The mint curves are decision boundaries of a degree-2 probe: a circle in A, an ellipse in B. Both are quadratic curves, so the same family separates the classes in both models. The arrow on top: to move a trained probe from A to B, you align only the part of the hidden state that the probe family can see.",
    "Inside the frame: the exact theory for the last layer before the readout, with synthetic and real tasks. Outside: earlier layers, where equivalent models can differ in more ways, and probes above degree 2."
  ],
  parts: [
    ["MODEL A · FINAL-LAYER STATES · TOY EXAMPLE", "The hidden vector right before the last linear map (the unembedding), one dot per input. Two invented classes.", 0],
    ["linear probe ✗", "A linear classifier on that vector. Its boundary is a flat plane, so it fails when one class surrounds the other.", 0],
    ["affine map", "h becomes A·h + b. If the readout is changed to W·A⁻¹ (and the bias adjusted), the logits are the same. So A and B are the same function.", 1],
    ["MODEL B · SAME READOUT, NEW COORDINATES", "An equivalent realisation of model A. Same computation, different basis of the last hidden layer.", 1],
    ["degree-2 probe ✓", "A probe that also uses products of two coordinates (h_i·h_j). Its boundaries are ellipses and other quadratic surfaces.", 2],
    ["same probe family ✓", "An affine map turns a quadratic function into another quadratic function. So the family is stable, as the linear family is.", 2],
    ["monitor transfers via the probe-visible quotient", "A monitor is a probe used at run time. The quotient is the hidden state with all directions removed that no probe in the family can see.", 2]
  ],
  asks: [
    ["Why not use an MLP probe?", "The theory gives a reason for the polynomial hierarchy: it is the unique family that stays stable under these coordinate changes. The abstract does not discuss MLP probes. The usual worry with them is that the probe learns the task itself."],
    ["What do I do with the quotient?", "If you have a probe for model A and want it on model B, do not fit a map between the full hidden states. Fit it between the smaller spaces the probe can read. The abstract says this works across model families."],
    ["Does this hold for a mid-layer residual stream?", "Not proven. In the last layer, equivalent models differ only by an affine map. In earlier layers nonlinear parts follow, and the paper leaves that open."]
  ],
  gaps: "which models and tasks in the real-world experiments, how much degree 2 adds, and what \"coverage-aware\" means in detail."
},

"153510": {
  plain: "The model here is a spiking neural network, not an LLM. Its neurons do not output real numbers. They output spikes, 0 or 1 at each time step, like biological neurons. The network is a spiking ResNet trained to classify inputs. The authors analyse it with a neuroscience tool: for one neuron, find the neurons in the layer before whose spikes are correlated with it, and study that group.",
  beats: [
    "A spike raster, the standard neuroscience plot. Each row is one neuron of layer L−1. Left to right is time. Each small tick is one spike. Violet ticks are scattered. Inside the two gold frames almost all eight neurons spike at the same moment. That is a co-firing event, and it is rare.",
    "Why these eight neurons? They are the 1FC ensemble of one neuron in the next layer L: the neurons whose spikes have a statistically significant correlation with that neuron's spikes. The mint row at the bottom is that downstream neuron. The mint arrows show: right after each co-firing event, it spikes.",
    "The chart on the right. X-axis: how many neurons of the ensemble fire together. Y-axis: how strongly the downstream neuron responds. Both lines are flat, then rise in a straight line, like a ReLU. The mint line (large ensemble) is steeper than the violet (small). The gold dashed line marks the high co-firing zone: only there can the input class be read out. The curves are schematic.",
    "Inside the frame: trained spiking ResNets, groups built from pairwise correlations with the layer directly before. Outside: other spiking architectures, and groups built from correlations of three or more neurons or across several layers."
  ],
  parts: [
    ["8 NEURONS OF ONE 1FC ENSEMBLE · LAYER L−1", "1FC is first-order functionally connected. The group of previous-layer neurons that correlate with one chosen neuron. Eight is for the picture.", 0],
    ["time →", "A spiking network runs an input for several time steps. A neuron's activity is its spike train over these steps.", 0],
    ["rare co-firing", "A moment when most neurons of the ensemble spike together. The abstract says such events are infrequent.", 0],
    ["DOWNSTREAM NEURON · LAYER L", "The neuron the ensemble was built for. Functional connectivity is a correlation in activity, measured during inference. It is not read from the weights.", 1],
    ["ENSEMBLE CO-FIRING", "The summed activity of the ensemble at one moment: the x-axis of the chart.", 2],
    ["large ensemble", "Gain is the slope of the rising part. It grows with the number of neurons in the ensemble.", 2],
    ["class encoded here", "The class of the input can be decoded reliably only during high co-firing events. Scattered spikes carry little class information.", 2]
  ],
  asks: [
    ["How does this relate to circuits in LLMs?", "It is a correlational way to find upstream partners of a neuron. No patching and no gradients. Close to asking which previous-layer neurons co-activate with my neuron, then checking that their sum predicts it."],
    ["Could the correlations be an artefact?", "The abstract gives one control: permute the weights and the structure breaks. So it is shaped by training. It is still correlation; a causal test on the ensembles is not mentioned."],
    ["What is it good for?", "A diagnostic. Under noise or adversarial inputs the response curves break, mostly in early and middle layers. So you can point to the nodes and paths where a bad input goes wrong."]
  ],
  gaps: "which dataset and ResNet depth, the significance test for the correlations, and how co-firing is turned into one number."
},

"153608": {
  plain: "This is pure mathematics about ReLU networks, with no experiment and no LLM. The question: if I know the function a network computes, do I know its weights? There are two trivial freedoms: reorder the neurons, or scale a neuron's input weights up and its output weights down. The paper proves that for almost any architecture there are weight settings with no other freedom. For those, the function fixes the weights.",
  beats: [
    "Left: a small ReLU network with inputs x₁ and x₂, two hidden layers and one output f(x). Right: the input plane, the square of all (x₁, x₂). A ReLU network is flat in pieces. The lines are the borders between pieces, where the function bends. The arrow \"realises\" means: these weights give this function. The label asks the opposite: given the function, which weights?",
    "The hidden neurons light up one by one, and each time one line on the right lights up. Each neuron switches between off and on along one line in input space: its fold. First-layer neurons give straight folds. Deeper neurons give folds that bend where they cross earlier ones. The paper attaches weights to this pattern and calls it a weighted polyhedral complex.",
    "The new mint arrow goes backwards: from the fold pattern you can read back the weights. The stat on top counts the real degrees of freedom of the function: all parameters, minus one per hidden neuron. The one that is lost is the scaling freedom of that neuron.",
    "Inside the frame: a proof, for networks where the input and all hidden layers have at least two units. Outside: it does not say all weight settings are identifiable, only a region of them. Layers of width one are excluded."
  ],
  parts: [
    ["RELU NETWORK · WHICH WEIGHTS?", "A fully connected network with ReLU activations. The drawing has 2 inputs and 2 hidden layers of 3; the theorem covers any depth.", 0],
    ["realises", "The realisation map: weights in, function out. Many weight settings can land on the same function.", 0],
    ["INPUT SPACE · FOLDS OF THE FUNCTION", "The plane of all inputs. On each side of a line the function is one linear formula. On the line a ReLU switches.", 0],
    ["read back", "Identifiability: the function determines the weights, up to scaling and reordering of neurons.", 2],
    ["#params − #hidden neurons", "The functional dimension: in how many independent ways the function can change when you change the weights.", 2],
    ["= FUNCTIONAL DIMENSION, EXACTLY", "Earlier this number was known as an upper limit. The open set of identifiable weights shows it is reached.", 2]
  ],
  asks: [
    ["What is an \"open set\" of weights?", "A region of weight space with real volume: if you move the weights a little you are still inside. So identifiable settings are not rare exceptions. It does not say how large the region is."],
    ["Why should an interpretability person care?", "If the function fixed nothing about the weights, reading weights would be meaningless. This says that for many ReLU networks the weights are the function, up to scale and order. Then matching neurons between two networks is a well-posed task."],
    ["Does this apply to transformers?", "No. It is about plain ReLU networks. Attention, normalisation and residual connections bring other symmetries, and the abstract does not cover them."]
  ],
  gaps: "whether trained networks typically lie inside the identifiable region, and any statement for architectures other than plain ReLU networks."
}

});

RUSH.context({

"154076": {
  plain: "This is about how to build MLPs, not about LLM internals. You know the idea of a privileged basis: ReLU acts on each neuron alone, so the neuron basis is special. An isotropic activation acts on the whole vector, for example it changes only its length. Then no basis is special and you may rotate the hidden space freely. The paper rotates each layer with an SVD so that the weight matrix becomes diagonal. Then weak neurons are easy to see and to remove.",
  beats: [
    "One dense layer of an MLP. Left dots: the six input neurons. Right dots: the six output neurons. Each line is one weight, 36 in total. The two balls follow two of the paths. The effect of one weight on the function depends on all the others, so you cannot say which single line is unimportant.",
    "The gold ball is a change of basis found with a singular value decomposition (SVD) of the layer's weight matrix. Because the activation is isotropic, the rotations can be moved into the neighbouring layers and the network computes exactly the same function. What is left of this layer is one line per neuron: a diagonal matrix. Line thickness is the singular value, sorted from top to bottom.",
    "The two thinnest lines get a red cross: their singular values are small, so removing them changes the function very little. The big number: diagonal layers need about half the parameters of dense ones for the identical function, in the limit of large layers.",
    "Inside the frame: dense networks with isotropic activations. Outside: networks with ReLU or GELU, where the trick is not allowed, and whether isotropic networks reach good accuracy on large tasks."
  ],
  parts: [
    ["DENSE LAYER · 6 × 6 WEIGHTS", "A fully connected layer: output = W·input + b. Every input neuron is linked to every output neuron. Six is for the picture.", 0],
    ["rotate basis (SVD)", "W = U·S·Vᵀ. U and V are rotations, S is diagonal. The rotations are absorbed by the layers before and after. This is a symmetry: the function does not change.", 1],
    ["DIAGONALISED · ORDERED BY IMPACT", "The same layer after the change of basis. One link per neuron, with strength equal to a singular value, largest first.", 1],
    ["50%", "\"Asymptotic 50% parameter sparsification\" in the abstract. The function is preserved exactly, not approximately.", 2],
    ["low impact: removed", "The paper calls this neurodegeneration. The opposite, neurogenesis, keeps a buffer of almost inactive \"scaffold\" neurons ready to grow.", 2]
  ],
  asks: [
    ["What is an isotropic activation, concretely?", "A function of the whole activation vector that commutes with rotations. Typical form: keep the direction, pass the length through a nonlinearity. ReLU is not isotropic: rotate the input and you get a different result."],
    ["Why can I not do the same SVD in a ReLU network?", "The rotation U would have to pass through the activation to be absorbed by the next layer. ReLU(U·x) is not U·ReLU(x). With an isotropic activation the two are equal."],
    ["What is the interpretability gain?", "\"Neuron\" is then your choice of basis, and the SVD basis gives one-to-one links whose size you can read. The abstract only suggests this for monitoring; it shows no interpretability experiment."]
  ],
  gaps: "the exact activation used, the \"intrinsic length\" parameter, how the 50% comes about, and task accuracy against ReLU networks."
},

"154300": {
  plain: "The models here are pretrained vision models, not LLMs. A hidden layer has many dimensions. PCA tells you where the activations vary most. This paper asks a different question: along which directions of the hidden state does the output change most? It finds them with gradients, keeps only those directions and shows that a small subspace carries almost all of the task performance. The paper calls it the functional spine.",
  beats: [
    "Each dot is the activation of one layer for one input image, drawn in two dimensions. The cloud is wide from left to right. The violet arrow is the direction of most variance, what PCA gives you as the first component.",
    "The mint arrow is a different direction: the one where a small step changes the model's output most. It comes from a matrix built from gradients of the output with respect to this hidden state, averaged over inputs. Then every dot is projected onto that direction: the cloud collapses to a thin line. Everything across the line is thrown away.",
    "Top right, two bars, both schematic: only a small part of the dimensions is kept, most of the performance stays. Bottom right: for images where shape says one class and texture says another, the directions that matter for the shape task and for the texture task are almost at a right angle. The texture arrow turns red: it is ablated, and the shape task still works.",
    "Inside the frame: pretrained vision models, compared with three compression methods that look only at geometry. Outside: language models, and exact dimension counts, which the abstract does not give."
  ],
  parts: [
    ["ONE LAYER OF A VISION MODEL", "The activation vector of one layer, one dot per image. The method is applied at each layer separately.", 0],
    ["most variance", "Top principal component of the activations. One of the three geometric baselines keeps variance; the others keep neighbourhoods or global topology.", 0],
    ["task-relevant", "Top eigenvectors of a Fisher-like matrix on the hidden state: the average of (gradient)·(gradient)ᵀ, as I read it. Large eigenvalue means the output is sensitive along it.", 1],
    ["DIMENSIONS KEPT", "The share of task-relevant directions that are kept after projection. Schematic bar.", 2],
    ["PERFORMANCE KEPT", "Task accuracy when later layers see only the projected activation. Schematic bar.", 2],
    ["shape / texture", "Two tasks on the same cue-conflict images, for example a cat outline filled with elephant skin. Each task gets its own subspace.", 2],
    ["ablate texture: shape task intact", "Remove the texture subspace from the activation. Texture classification drops, shape classification does not. And the other way round.", 2]
  ],
  asks: [
    ["How is this different from PCA or an SAE?", "Both of those look only at the activations: where they vary, or which sparse code rebuilds them. This looks at what the rest of the network does with them. A direction with huge variance can have zero effect on the output."],
    ["How is it related to patching?", "It is the gradient version of the same question. Patching asks what happens if I replace this activation. The Fisher-like matrix asks, to first order, which small changes of this activation move the output."],
    ["What can I do with the subspace?", "Three uses in the abstract: compress a layer, protect old tasks in continual learning by keeping updates orthogonal to their subspaces, and compare two models only in the directions that matter."]
  ],
  gaps: "the exact matrix, which models and layers, and how many dimensions are needed for which accuracy."
},

"148384": {
  plain: "Attribution methods such as SHAP give every input feature (a token, an image patch) one number: its share of the model output. But a token is often important only because of another token. This paper asks the second question: how much does token j change the attribution of token i? It gets the answer by running the same Shapley computation again, one level up. The models are black boxes here; only inputs are masked.",
  beats: [
    "Four tiles: the tokens of a made-up review. Brightness is the first-order attribution φ: how much this token contributes to the model's output, for example the sentiment. \"good\" is brightest. The label asks what the map cannot answer: why does \"good\" get this score, and which other words shaped it?",
    "The gold frame picks one token: \"good\". Now its attribution number is treated as the thing to explain. Each arc goes from another token j into \"good\". Arc thickness is the meta-attribution: how much the attribution of \"good\" changes because token j is present. The arc from \"not\" is thickest. The arcs have a direction: not→good is not the same number as good→not.",
    "The stacked bar on the right is the proof in one picture. The attribution of \"good\" is exactly the sum of its meta-attributions: a part from \"good\" itself and one part from each other token. Nothing is left over. The sizes are schematic.",
    "Inside the frame: demonstrations on three kinds of model. Outside: how expensive the second level is, and any benchmark number. The abstract has none."
  ],
  parts: [
    ["TOY EXAMPLE · FIRST-ORDER ATTRIBUTION φ", "φ_i(f): the usual attribution of feature i for model f. Here Shapley values: the average change of the output when token i is added to a random subset of the others.", 0],
    ["why this score?", "The open question of first-order maps. They show that a token matters, not through which other tokens.", 0],
    ["φ not→good · strong", "A meta-attribution φ_{j→i}: the Shapley value of token j in a new game whose payoff is the attribution of token i.", 1],
    ["φ(good) = Σ meta-attributions", "The proved decomposition. Every first-order attribution splits into its meta-attributions with no remainder.", 2],
    ["good itself", "The part of the attribution of \"good\" that does not depend on any other token.", 2],
    ["from not", "The part that exists only because \"not\" is in the sentence. In a real model this is where negation would show up.", 2]
  ],
  asks: [
    ["What is a \"game\" here?", "Cooperative game theory: players form groups and each group earns a payoff. Players are the tokens. A group is the set of tokens left unmasked. The payoff is the model output, or in the metagame the attribution of one token."],
    ["How is this different from an attribution graph?", "An attribution graph follows the computation through internal features. This never opens the model. It masks inputs and measures, so edges go from input feature to input feature only."],
    ["How is it different from Shapley interaction indices?", "Those give one symmetric number for a pair. Meta-attributions have a direction: the effect of j on i and of i on j can differ. The paper proves they extend those indices."]
  ],
  gaps: "the cost in model calls, how masking is done in each model type, and which language, vision-language and diffusion models were used."
},

"149612": {
  plain: "This is an attribution method for image classifiers, not LLM internals. Integrated Gradients (IG) explains a prediction by walking from a blank baseline image to the real image in a straight line and adding up the gradients on the way. Baseline and path are arbitrary choices. FRInGe makes both choices in the space of the model's output probabilities: start where the model is maximally unsure, and move to the real prediction along the shortest path there.",
  beats: [
    "Right: the triangle is the space of predictions for three classes. A point is one output distribution. A corner means full confidence in that class; the top corner is the predicted class. Pink: the predictions the model makes along the IG path from a black image to the real image. In pixel space the path is straight; here it zigzags. Left: the IG attribution map, drawn as scattered pink cells.",
    "Mint: the FRInGe path. It starts in the middle of the triangle, where all classes are equally likely (max entropy), and runs in one smooth curve to the prediction. For each point of the curve the method finds an input that gives that prediction. Gradients with respect to the pixels are added up along these inputs. The balls carry them to the left: the FRInGe map, drawn as one spot.",
    "The pink path is gone. Numbers: tested on six ImageNet architectures. The clearest gain is on MAS scores, a family of attribution metrics. On the two other metrics on screen it is about as good as the existing methods.",
    "Inside the frame: six image classifiers. Outside: language models, and a real gain on infidelity. The two maps in the film are illustrations; the abstract reports scores, not how the maps look."
  ],
  parts: [
    ["IG · BLACK BASELINE", "Integrated Gradients: (input − baseline) times the gradient, averaged over steps on the line between them. A black image is the common baseline.", 0],
    ["SPACE OF PREDICTIONS · SCHEMATIC PATHS", "The probability simplex. With three classes it is a triangle. ImageNet has many more classes; three are drawn.", 0],
    ["heuristic baseline", "Where the model's prediction for the black image lies. It is not a neutral point: the model can be confident on a black image.", 0],
    ["max entropy", "The uniform distribution. FRInGe uses \"the model predicts nothing\" as reference, not \"the image shows nothing\".", 1],
    ["Fisher–Rao geodesic", "The shortest path between two probability distributions when distance means how easy they are to tell apart statistically. On the simplex it is a smooth arc.", 1],
    ["FRINGE", "Fisher–Rao Integrated Gradients. The attribution map from gradients summed along the input path that follows the geodesic.", 1],
    ["6 models", "Six ImageNet architectures. The abstract does not name them.", 2],
    ["PERTURBATION AUC · INFIDELITY: COMPETITIVE", "Two standard faithfulness tests: delete the top pixels and watch the output, and compare predicted with real output change. No clear win here.", 2]
  ],
  asks: [
    ["How do you walk in prediction space if you can only change pixels?", "You ask, at each step, which small pixel change moves the prediction in the wanted direction. The Fisher metric \"pulled back\" to the input gives that. Trust regions limit each step in KL and in pixel distance so the path stays stable."],
    ["Why does the IG path wander at all?", "The model is nonlinear. Halfway images between black and the real image are off-distribution, and the model can output anything there. The gradients collected at such points add noise to the map."],
    ["Could I use this on an LLM?", "The idea carries over: the next-token distribution is also a point on a simplex. The paper did not test it, and with a large vocabulary the geometry is much bigger."]
  ],
  gaps: "what MAS stands for and measures, how the first input (the max-entropy point) is found, and the cost against plain IG."
}

});

RUSH.context({

"150190": {
  plain: "The model here is CLIP-like: one encoder for the image, one for the text, and a similarity score between the two output vectors. This is input attribution, not internals. A normal attribution map tells you which pixels matter and, separately, which words matter. It does not tell you which pixels matter because of which word. This paper computes that pairing, called a feature interaction, down to single pixels.",
  beats: [
    "Left: the image as a grid, one cell per pixel region. Right: the four tokens of a made-up caption. The model says image and caption match. Brightness is first-order attribution: how much each cell or each word contributes to the match score. Two separate maps. Nothing links \"dog\" to the place of the dog.",
    "Now one word is selected (mint tile) and the image grid shows something new: the interaction of every pixel with that word. First \"dog\": a spot in the middle lights up. Then \"grass\": the band at the bottom lights up. The arc goes from the word to its pixels. The map is one row of a big table with words on one side and pixels on the other.",
    "Top right: what earlier methods give. They work on a fixed grid of large patches, so a region can be no finer than a patch. Left, framed in mint: the GEFI map at pixel level. The paper also proves that its estimate equals the Shapley Interaction Index, the standard game-theory definition of interaction.",
    "Inside the frame: dual-encoder models such as CLIP, where the efficient version works. Outside: models that mix image and text inside one network, and measured speed or faithfulness. The abstract gives no numbers."
  ],
  parts: [
    ["IMAGE", "The input image. The blob is the dog, the bottom band is grass. A drawing, not a real photo.", 0],
    ["CAPTION · TOY EXAMPLE", "The text input, split into tokens. Invented for the film.", 0],
    ["match ✓", "The model output that is explained: the similarity of the image vector and the text vector.", 0],
    ["IMAGE ATTRIBUTION", "A first-order map: one number per pixel region, computed with the caption fixed. The text map is the same idea on the other side.", 0],
    ["PIXELS × 'dog'", "Second-order interaction: for each pixel, how much more pixel and word contribute together than the two do alone.", 1],
    ["FIXED PATCHES · EARLIER METHODS", "Earlier cross-modal interaction methods score pairs of (image patch, token). The patch size sets the resolution.", 2],
    ["GEFI · PIXEL LEVEL", "Gradient-Estimation-Based Feature Interaction. The interaction is estimated from gradients of a local stand-in for the model, not by masking all pairs.", 2]
  ],
  asks: [
    ["Why is the dual-encoder structure needed?", "In CLIP the score is a dot product of an image vector and a text vector. Each side can be differentiated on its own, and the interaction is built from the two gradients. In a model with cross-attention between the sides this split does not exist."],
    ["How is this different from looking at cross-attention?", "CLIP has no cross-attention to look at; the two sides meet only in the final dot product. And this is defined on the output score, so it has a clear meaning in the Shapley sense."],
    ["What is \"proxy gradient estimation\"?", "The abstract names the framework and does not define it. In general: approximate the model near the input by a simpler function fitted on perturbed inputs, and use the gradient of that. This is my reading."]
  ],
  gaps: "the GEFI formula, what PM in GEFI-PM stands for, which CLIP models, and all numbers on cost and faithfulness."
},

"151683": {
  plain: "The models are large vision-language models that answer questions about chest X-rays. People put an attribution map on the answer to show which part of the image was used. But nobody knows which part the model really used, so the map cannot be checked. This paper builds a test set where it is known, by editing the image and watching the answer. Then it tests 11 attribution methods, and most of them fail.",
  beats: [
    "Left: a chest X-ray as a grid, the two bright areas are the lungs. The gold box is the region a radiologist marked for this question. Right: the question and the model's answer. The pink cells are an attribution map for that answer, from one of the usual methods. It lights up in a corner, far from the box.",
    "Is the map wrong, or did the model really use the corner? To find out, the gold ball edits the image inside the expert region, so the finding is gone, and the model is asked again. The answer flips from Yes to No. So this region caused the answer. Only samples like this are kept in the test set.",
    "On these verified samples, the test is simple: does a method's map hit the region? Pink stat: across 11 methods and six models, existing maps often miss it. Mint: the map of the paper's own method, MedFocus, falls inside the gold box.",
    "Inside the frame: chest X-ray question answering, six open models, direct answers and step-by-step reasoning. Outside: CT, MRI and other images, and closed models. The abstract gives no scores."
  ],
  parts: [
    ["CHEST X-RAY · SCHEMATIC", "The image input of the vision-language model. A drawing of two lungs, not patient data.", 0],
    ["TOY EXAMPLE", "A question of the kind found in chest X-ray VQA (visual question answering) datasets. Invented for the film.", 0],
    ["expert region", "A box drawn by a radiologist around the finding the question is about. It comes with the dataset.", 0],
    ["ATTRIBUTION MAP", "A heat map over the image for the model's answer, from one of the 11 tested methods (gradient, attention or perturbation based).", 0],
    ["counterfactual edit", "Change only the expert region so that the finding is removed, and run the model again. The abstract does not say how the edit is made.", 1],
    ["11 methods × 6 models", "The benchmark: every attribution method on every open-source model, in two output modes.", 2],
    ["MEDFOCUS", "The paper's method. It finds anatomical regions for clinical concepts, then intervenes on each region and measures the change of the output.", 2]
  ],
  asks: [
    ["How is this related to activation patching?", "Same logic, on the input. You change one thing and check if the output changes. Here it is used twice: to build ground truth for the test set, and inside MedFocus to score regions by their causal effect."],
    ["What does \"unbalanced optimal transport\" do in MedFocus?", "Optimal transport matches two sets of points at the lowest total cost. Unbalanced means some points may stay unmatched. The abstract says it is used to localise the anatomical regions; what is matched with what is not stated."],
    ["Is the test fair to methods that are not causal?", "The test set keeps only cases where the region is proven to matter, so a faithful map must light it up. A map can still be right about other evidence the model also used; the test does not check that."]
  ],
  gaps: "which models and attribution methods, how the image edit is done, how many samples survive the filter, and all scores."
},

"151939": {
  plain: "This is input attribution for image models, not LLM internals. A multi-spectral image, such as a satellite image, has more channels than red, green and blue: each channel is one band of wavelengths. A heat map tells you where the model looked. A channel score tells you which band matters overall. This paper gives both at once: for every position and every channel, one number.",
  beats: [
    "Left: the usual spatial heat map over the image, one cell per position. It says where. Right: the same image split into its four spectral channels. The map on the left cannot say which of the four channels made that spot important. That is the question in the box.",
    "The gold squares mark the same position in all four channels. Everything around it stays as it is in the real image. Only at this one position, channels are switched between their real value and a baseline value, in all combinations, and the model output is recorded. The Shapley value shares the effect between the four channels. Repeat for every position: channel 3 gets a bright spot, channel 1 a weak one.",
    "The mint frame marks the answer for this toy case: channel 3 is the band that mattered at that place. The number below is about cost. On the burn-scar dataset SSI is better than a Monte Carlo Owen estimator and needs only about 6% of its model calls.",
    "Inside the frame: three datasets, with two choices of baseline value. Outside: the other possible meaning, where you average over many surrounding contexts, and data that are not images."
  ],
  parts: [
    ["MULTI-SPECTRAL IMAGE", "An image with several wavelength bands per pixel, for example visible light plus infrared from a satellite.", 0],
    ["SPATIAL HEATMAP: WHERE", "A normal attribution map: one number per position, all channels merged.", 0],
    ["4 SPECTRAL CHANNELS · TOY EXAMPLE", "The same image, one grid per band. Four is for the picture; real sensors have more.", 0],
    ["one position", "One spatial cell g. The players of the game are the pairs (g, c): this position in channel c.", 1],
    ["Shapley over channels · context fixed", "A small game per position. Players: the channels at this position. Payoff: the model output. All other positions keep their observed values.", 1],
    ["≈6%", "Share of the evaluation budget (model forward passes) of MC-Owen that SSI used on HLS Burn Scar.", 2],
    ["the channel that mattered", "One column of the result matrix. SSI stands for Spectral-Spatial Interpretation; its output is positions × channels.", 2]
  ],
  asks: [
    ["Why is it so much cheaper than full Shapley?", "Full Shapley would mix all positions and all channels in one game, with a huge number of coalitions. SSI plays one small game per position with only the channels as players. With few channels that can be computed exactly."],
    ["What is an Owen value?", "A version of the Shapley value for players that come in groups. Here the group is a position, the members are its channels. Owen also averages over which other positions are present. SSI does not; it keeps them all present."],
    ["What do I lose by fixing the context?", "You get the effect of a channel given this exact image around it. You do not learn what the channel would contribute if the surroundings were missing too. The paper is open about this difference."]
  ],
  gaps: "which models were explained, the grid size of a \"position\", and the deletion and insertion scores."
},

"151943": {
  plain: "The model here is a neural weather forecaster, not an LLM. To explain a forecast, people compute a gradient map: which input points changed the output most. Gradient maps are noisy, so the standard fix, SmoothGrad, adds random noise to the input several times and averages the maps. This paper shows why that fails on weather fields, and replaces the average with one from optimal transport.",
  beats: [
    "Three small grids. Each is an attribution map for the same forecast: a map of the input region, bright where the input mattered most. The only difference is the random noise added to the input before the gradient was taken. The bright spot is in a different place each time: left, middle, right. The noise does not change how strong the spot is. It moves it.",
    "Below: the SmoothGrad result. The pink balls carry the three maps down, and they are averaged cell by cell. Because the three spots do not overlap, the average is a long pale smear. It suggests a wide region mattered, which no single map says.",
    "Bottom right in mint: the same three maps combined with a Wasserstein barycenter. It treats each map as a pile of mass and finds the pile that is the cheapest to reach from all three by moving mass. The result has the shape of one spot and sits at the average position. The text on the right is the claim from the abstract.",
    "Inside the frame: regional weather data and one forecasting model that meteorologists checked. Outside: global models and other physical fields. The abstract says \"promising\" and gives no numbers."
  ],
  parts: [
    ["ATTRIBUTION MAPS OF ONE WEATHER FORECAST · SCHEMATIC", "Gradient of one forecast output with respect to the input fields (such as pressure or wind on a map grid). Drawn, not real data.", 0],
    ["NOISE DRAW 1 / 2 / 3", "One random perturbation of the input. Each draw gives its own gradient map.", 0],
    ["POINTWISE MEAN · BLURRED", "SmoothGrad: the average of the maps at each grid point. Works when noise only changes the amplitude of the map.", 1],
    ["WASSERSTEIN BARYCENTER", "The \"average\" in optimal transport. Like averaging where sand piles are, not how high the sand is at each point.", 2],
    ["WASSERSTEINGRAD · SHARP", "The paper's method: the entropic Wasserstein barycenter of the perturbed attribution maps. Entropic means a smoothed version that is fast to compute.", 2],
    ["improves on gradient baselines", "The stated result, for a single forecast step and for autoregressive forecasts, where the model's output is fed back as its next input.", 2]
  ],
  asks: [
    ["Why does noise move the spot here and not on photos?", "A weather field is smooth and it flows. A small change of the input shifts where a front or a vortex is, and the gradient follows the structure. In a photo the object stays where it is, and noise changes only pixel values."],
    ["Could this matter for attribution on LLMs?", "Only where position is continuous. Tokens do not shift by half a position. It could matter for audio, video or time series models, where the same failure of averaging is likely. That is my guess, not in the abstract."],
    ["Is a barycenter expensive?", "The entropic version is solved with a fast iterative algorithm (Sinkhorn). The abstract calls the adaptation efficient; it gives no timing."]
  ],
  gaps: "which weather model and variables, how many noise draws, and the metrics behind \"promising\"."
}

});

RUSH.context({

"152941": {
  plain: "An early-exit network has small classifier heads attached at several depths. If an early head is already sure, the run stops there and the remaining layers are skipped, which saves time. The usual rule is \"stop when confidence is above a threshold\". This paper adds a second signal: the attribution map at each exit. Stop only when the map is strong and no longer changes from one exit to the next. The models are mostly image CNNs.",
  beats: [
    "The glass slabs are the layers of one image classifier, bottom to top. The columns are parts of the input image. The three bright nodes are exits: places where a small extra head can already output a class. Light runs only to EXIT 1. The head there is confident, so the usual rule stops. The red label says the problem: confident is not the same as correct.",
    "Now the run goes on. Beside each exit is a small grid: the attribution map computed for the prediction at that exit, showing which image regions it relies on. At EXIT 1 the map is pink and scattered. At EXIT 2 it is a compact spot: it changed, so continue. At EXIT 3 the spot is the same as at EXIT 2: stable, so exit here. The layers above are skipped.",
    "The two numbers compare with running all layers every time: up to 2.5% better accuracy and up to 24% less inference time. The line at the bottom is the practical trick: computing attribution maps during inference would eat the savings, so a small predictor is trained to guess the score from cheap features.",
    "Inside the frame: three CNN families, plus one vision transformer and one BERT-based model with similar trends. Outside: generative LLMs, and how the cheap predictor behaves when the data shift."
  ],
  parts: [
    ["EARLY-EXIT CNN · SCHEMATIC", "A stack standing in for ResNet, MobileNet and MSDNet with added exit heads. \"img\" columns are regions of the input image.", 0],
    ["EXIT 1 / 2 / 3", "Classifier heads on intermediate layers. Each gives a full prediction from the features computed so far.", 0],
    ["confident → stop  ✗", "The baseline policy: exit when the top class probability passes a threshold. The paper says it gives little insight into whether the stop is reliable.", 0],
    ["map changed → continue", "PFAM, Progressive Feature Attribution Maps: the attribution map at each exit, compared with the one at the previous exit.", 1],
    ["map stable → exit", "IEES, the Interpretability-Based Early-Exit Score, joins three things: confidence, attribution strength, and stability across exits.", 1],
    ["LAYERS SKIPPED", "Everything above the chosen exit is not computed for this input. That is where the time is saved.", 1],
    ["+2.5%", "Best-case accuracy gain against full-depth inference. \"Up to\", so most settings gain less.", 2],
    ["A LIGHT PROXY PREDICTS THE SCORE", "A small model trained to estimate IEES from inexpensive features, so no attribution map is computed when the network is deployed.", 2]
  ],
  asks: [
    ["Why would a stable map mean a reliable prediction?", "If the evidence the network points to still moves around between exits, the computation has not settled, even when the output probability is high. This is the paper's working assumption; the abstract supports it only through the accuracy gain."],
    ["How can early exit be more accurate than the full network?", "Sometimes the last layers overwrite an early prediction that was right, an effect called overthinking. A good exit rule keeps those. The abstract only reports the number, so this is the usual explanation, not theirs."],
    ["How is this interpretability?", "It uses an interpretability tool as a control signal. It does not explain the model better. It is close to the logit lens idea of reading predictions at intermediate layers, with attribution added."]
  ],
  gaps: "which attribution method makes the maps, the formula of IEES, what the proxy's cheap features are, and how well the proxy tracks the real score."
},

"153562": {
  plain: "The models are vision transformers (ViTs) for image classification. A self-explaining ViT outputs the class and a map of the important patches in one forward pass, but training it needs labels for which patches matter. This paper trains such a model once, on ImageNet, takes the difference in weights that the explanation training caused, and adds that difference to other classifiers. They then output explanations too, with no explanation labels of their own.",
  beats: [
    "The floor is weight space: each ball is one whole model, placed by its weights. The violet ball is the target ViT, a classifier someone already has. The grid on the right is an image from its dataset. The model gives a class, but no explanation: the box says \"explanation ?\".",
    "Two more models appear. \"base ViT\" is the pretrained starting point. The mint ball is the same model after training on ImageNet-1k with extra supervision that tells it which patches are the evidence. The gold arrow between them is the explainability vector: self-explaining weights minus base weights, one number per weight.",
    "The same gold arrow is added to the target ViT. This gives a new model, \"target + vector\". No training happens on the target side. Its output now includes a patch map, shown in mint on the image. The stat: one vector, made once, works on ten different target datasets.",
    "Inside the frame: ViTs that come from vision-language models, ten target datasets. Outside: other architectures, and vectors made from another source than ImageNet-1k. Accuracy is \"largely\" kept, so some is lost."
  ],
  parts: [
    ["WEIGHT SPACE", "A space with one axis per weight. A point is a full set of weights. Two models can be subtracted if they have the same architecture.", 0],
    ["target ViT · prediction only", "A classifier fine-tuned on the target dataset from the image encoder of a vision-language model (CLIP-style). It has no explanation output.", 0],
    ["TARGET IMAGE · NO EXPLANATION", "An image from the target domain. No patch-level labels exist for it.", 0],
    ["base ViT", "The shared pretrained weights from which both the source and the target model were fine-tuned. Task arithmetic needs this common start.", 1],
    ["self-explaining ViT · ImageNet-1k", "The base model trained on ImageNet-1k with class labels plus patch-level explanation supervision.", 1],
    ["explainability vector", "A task vector: weights after minus weights before. It stores \"what changed when the model learned to explain\".", 1],
    ["target + vector", "Target weights plus the explainability vector. Simple addition, weight by weight.", 2],
    ["EXPLANATION, NO TARGET LABELS", "The patch map the new model outputs for a target image. The target side never saw explanation supervision.", 2]
  ],
  asks: [
    ["How is this different from a steering vector?", "A steering vector is added to activations at run time. A task vector is added to the weights, once, and gives a new model. Both rely on the same hope: a skill is a direction you can add."],
    ["Why should weight differences add up at all?", "Both models were fine-tuned from the same pretrained weights and stay close to them. In that small region, changes for different skills interfere little. This is the known empirical finding of task arithmetic, not a proof."],
    ["Can I know in advance if the transfer will work?", "Partly. The paper finds that a few model-internal features predict the transfer outcome better than chance, without target explanation labels. The abstract does not say which features."]
  ],
  gaps: "how the self-explaining ViT produces its map, where the patch labels come from, the scaling of the vector, and the size of the accuracy loss."
},

"155095": {
  plain: "This is activation patching, the tool you know, used to make attribution maps for vision transformers (ViTs). The usual maps come from gradients, attention weights or masking pixels. Here the question for each image patch is asked directly: take the internal activations at this patch's token position, put them into a run on a neutral input, and see how much the score of the class goes up. That increase is the patch's value in the map.",
  beats: [
    "Two copies of the same ViT. The glass slabs are layers; each column is one patch token, p1 to p4. Left, the image run: the model sees the real image and outputs class A. Right, the neutral context run: the same model on an input with no class evidence (the dots). Its output shows no class.",
    "One column is chosen: patch p2. Its residual activations in the middle layers (gold) are copied from the image run and written into the same position and layers of the neutral run. Then the neutral run continues to the top. Its score for class A goes up. So the representation of p2 alone carries evidence for class A.",
    "Repeat for every patch. Each patch gets one number: the class A score after its activations were inserted. Arranged as a grid, these numbers are the CAAP map on the right, one cell per patch. The mint text is the claim: more faithful and better localised than the other methods tested.",
    "Inside the frame: several ViT backbones with standard attribution metrics. Outside: CNNs and language models. The abstract has no numbers and does not say how many forward passes one image needs."
  ],
  parts: [
    ["IMAGE RUN", "A normal forward pass on the image to be explained. The source of the activations.", 0],
    ["p1 / p2 / p3 / p4", "Patch tokens. A ViT cuts the image into patches and treats each as a token, like words in a sentence. Four stand in for the usual hundreds.", 0],
    ["NEUTRAL CONTEXT RUN", "A forward pass on a neutral input. The target of the patch. The abstract says \"neutral target context\" and does not say what it is.", 0],
    ["class A", "The class predicted for the real image. Its score in the patched run is the attribution signal.", 0],
    ["MIDDLE LAYERS", "The range of layers where activations are replaced. After the patch token has taken in context, before late layers mix everything globally.", 1],
    ["class A score ↑", "The readout of the patched run. A large rise means this patch's representation is sufficient to push the model towards class A.", 1],
    ["CAAP MAP · ONE CELL PER PATCH", "Causal Attribution via Activation Patching. The grid of scores, one per patch position, laid over the image.", 2]
  ],
  asks: [
    ["Which direction of patching is this?", "Clean into neutral, one position at a time. It tests sufficiency: does this patch's activation alone bring the class back? It does not test necessity, which would be removing the patch from the clean run."],
    ["Why not patch at the input, as occlusion does?", "At the input a patch is only pixels. In the middle layers its token already holds what attention gathered from other patches. The paper wants that contextualised evidence, and it avoids the unnatural masked images."],
    ["Why not the last layers?", "Late in a ViT the information is mixed across all tokens, so a single position no longer belongs to one image region. The map would lose spatial detail."]
  ],
  gaps: "what the neutral input is, the exact layer range, which ViTs and metrics, and the cost (one patched run per patch, as I read it)."
},

"155520": {
  plain: "In a transformer, a token's influence depends on what it is and on where it stands. Models are known to over-weight the first and last positions. A normal attribution method gives one score per token and mixes the two effects. This paper wraps existing attribution methods so that they return two scores: one for the content and one for the position. It is input attribution, model-agnostic, tested on text, images and clinical time series.",
  beats: [
    "Five tiles: the tokens of a made-up review. Brightness is a standard attribution score, how much each token contributed to the prediction. The first and the last tile are brightest. You cannot tell whether \"great\" matters as a word or only because it stands first.",
    "The same sentence, now with two new rows. Mint row: feature attribution, the share that belongs to the word itself. Blue row: position attribution, the share that belongs to the slot, whatever stands in it. Slot 1 and slot 5 are bright in blue: a position effect. \"long\" is bright in mint: a real word effect. The gold arc is a what-if the method can also score: how does the prediction change if a token moves to another slot?",
    "The bar chart shows how much more faithful the maps get with the split, in the standard insertion and deletion tests. Mint pair: feature scores, 17.5% and 55%. Blue pair: position scores, 16.8% and 43%.",
    "Inside the frame: vision, language and clinical time-series benchmarks. Outside: models with no positional embeddings, and clinical tasks other than the one sepsis study."
  ],
  parts: [
    ["TOY EXAMPLE", "An invented five-token sentence for a sentiment classifier. Not from the paper.", 0],
    ["STANDARD ATTRIBUTION · ONE SCORE PER TOKEN", "Any usual method (perturbation, gradient or boundary based). Token content and token position are counted together.", 0],
    ["FEATURE ATTRIBUTION · THE WORD", "The part of the importance that travels with the token content, independent of where it sits.", 1],
    ["POSITION ATTRIBUTION · THE SEAT", "The part that belongs to the position index. In a transformer this information enters through the positional embedding.", 1],
    ["what if 'long' moves to slot 1?", "A counterfactual positional explanation: a score for how the prediction changes when a feature is relocated.", 1],
    ["FAITHFULNESS GAIN · INSERTION / DELETION", "Insertion: add inputs in order of importance and watch the output rise. Deletion: remove them and watch it fall. A better map changes the output faster.", 2],
    ["INS / DEL", "Relative gain against the unsplit base method. Mint bars for feature attributions, blue bars for position attributions.", 2]
  ],
  asks: [
    ["How can a black-box method separate word and position?", "The natural way is to treat the token embedding and the positional embedding as two inputs and perturb them separately: keep the word, change its position id, and the reverse. The abstract does not give the construction, so this is my reading."],
    ["How does this relate to positional bias in LLMs?", "It measures it per input. Primacy and recency effects are usually shown as averages over many prompts. Here each prediction gets its own position map."],
    ["What did the sepsis study show?", "On forecasting sepsis from hospital time series, the split recovered bedside signals that doctors already trust and that standard attribution missed. It is one case study."]
  ],
  gaps: "how the two scores are computed for each base method, which models and datasets, and the baseline of the faithfulness gains."
}

});

RUSH.context({

"154781": {
  plain: "This is neuroscience theory, not about LLMs. Neurons in the visual cortex respond to images, with noise. A basic question: how far apart are two images for this population of neurons, meaning how reliably can you tell them apart from the responses? Several definitions of that distance exist and they give different pictures. The paper derives one definition from first principles and shows it is tied exactly to the mutual information between images and responses.",
  beats: [
    "Left: a brain and five wavy lines, the recorded activity of a population of neurons over time. The gold band is the moment one image is shown: the response to that image. Right: the square grid is stimulus space. Every point of it is one possible image; neighbours are similar images. The arrow asks: given the responses, what is the right distance between two points of the grid?",
    "Two things happen to the grid. First every second line fades: this is coarse-graining, looking at the images with less detail, as if blurred. The paper demands that distances shrink in a consistent way when detail is lost. Only one geometry obeys this rule. Then the grid stretches along one diagonal and shrinks along the other: that is this geometry, the multi-scale Fisher metric.",
    "The two arrows on the grid show how to read the stretch. Along the mint arrow the grid is long: changing the image this way changes the responses reliably, so this direction is well encoded and carries a lot of mutual information. Along the pink arrow the grid is short: the neurons hardly notice such a change. On the left, the mint traces are the neurons that carry the well-encoded direction.",
    "Inside the frame: visual cortex responses to natural images. Outside: other brain areas, and the error of the diffusion model that is used to estimate the metric from data."
  ],
  parts: [
    ["NEURAL POPULATION RESPONSES", "Activity of many recorded neurons in visual cortex. Five traces stand for the population.", 0],
    ["response to one image", "The population activity while one stimulus is on screen. It varies from trial to trial, so it is a distribution, not one vector.", 0],
    ["STIMULUS SPACE · EACH POINT IS AN IMAGE", "The space of inputs. For natural images it has one axis per pixel; two axes are drawn.", 0],
    ["distance = ?", "A representational geometry: a rule that gives each pair of nearby stimuli a distance, based on how different the neural responses are.", 0],
    ["coarse-grain: lose fine detail", "Reduce the resolution of the stimulus. Two images that differ only in fine detail become the same point, so their distance must go to zero.", 1],
    ["multi-scale Fisher metric", "Fisher information says how well a tiny change of the stimulus can be detected from noisy responses. The paper extends it from tiny changes to all scales.", 1],
    ["well encoded / poorly encoded", "The eigenvectors of the metric with large and small eigenvalues. Large: image changes that add most to mutual information.", 2]
  ],
  asks: [
    ["How does this connect to what I do with LLMs?", "It is the same question as \"which directions in input space does the representation care about\". The answer here is a matrix at each input whose top eigenvectors are the most informative changes. A Jacobian-based analysis of a network layer is the nearest relative."],
    ["Why a diffusion model?", "The metric needs gradients of probability densities over stimuli, the score function. A diffusion model learns exactly that, at many noise levels, and the noise levels play the role of the scales. This is my reading; the abstract only says the metric can be estimated with diffusion models."],
    ["What came out for real data?", "The top eigenvectors gave readable image features, and they stayed the same when modelling choices were changed. The abstract does not say which features."]
  ],
  gaps: "the formula of the metric, the recordings used (species, area, number of neurons), and what the found image features look like."
},

"155584": {
  plain: "You know the problem: single neurons are polysemantic, so a network looks like one tangled mass with no modules. This paper says that conclusion depends on the level you look at. It defines three levels of modularity: separate neurons, separate subspaces after a rotation, and separate subspaces after a more general linear map. It learns the split at each level and tests it by ablation. Many networks with mixed neurons turn out modular at the subspace level.",
  beats: [
    "Six large balls: six neurons of one layer of a vision model, a made-up example. Inside each neuron sit two small balls, blue and violet. Blue is how much the neuron responds to image content, violet how much to image style. Every neuron has both. At the unit level there is no \"content neuron\" and no \"style neuron\".",
    "The gold ball is a learned rotation of the activation space: new axes, each a combination of all six neurons. The blue and violet parts fly out of the neurons and gather in two groups on the right. In the new axes some carry only content and the others only style: two subspaces. The neurons themselves did not change.",
    "The test. The content subspace gets a red cross: it is ablated, projected out of the activations. The table on the right shows the two tasks after each ablation. Ablate content: the content task fails, the style task still works. Ablate style: the reverse. This pattern is a double dissociation.",
    "Inside the frame: vision models, language models and recurrent networks trained on many tasks. Outside: splits that need a nonlinear map, and how often a network has no modules at any level."
  ],
  parts: [
    ["UNIT LEVEL · EVERY NEURON IS MIXED", "The strictest level: different computations must live in different neurons. Mixed selectivity breaks it.", 0],
    ["content / + style", "Two task-relevant variables in a vision model. In language models the paper uses syntax and semantics for the same test.", 0],
    ["TOY EXAMPLE · 6 NEURONS", "Six units stand in for a layer. The real layers and models are not named in the abstract.", 0],
    ["rotate basis", "The orthogonal level: search for a rotation after which the tasks use disjoint groups of axes. The third level allows any bounded linear map.", 1],
    ["content subspace", "The set of rotated axes that the content task uses. Every original neuron contributes to it a little.", 1],
    ["style subspace", "The rotated axes the style task uses. Orthogonal to the content subspace at this level.", 1],
    ["ablate content / ablate style", "Selective ablation: remove one subspace from the activation and run the rest of the network. A causal test, not a correlation.", 2],
    ["DOUBLE DISSOCIATION", "A term from neuropsychology. Damage A breaks task 1 but not 2, damage B breaks 2 but not 1. Taken as evidence for two separate modules.", 2]
  ],
  asks: [
    ["How is this different from SAE features or DAS?", "An SAE finds many sparse directions with no task in mind. Here you start from two tasks and look for two subspaces that separate them. That is close to distributed alignment search: learn a rotation, then intervene on the subspace."],
    ["What does \"bounded linear map\" add over a rotation?", "The subspaces no longer need to be orthogonal to each other. \"Bounded\" stops the map from stretching a tiny leftover signal until it looks like a clean split. The abstract does not give the bound."],
    ["What changes for me?", "\"No modular neurons\" is not evidence for \"no modules\". Before saying two functions are entangled, test a learned subspace split with ablation in both directions."]
  ],
  gaps: "which models and layers, how the decomposition is trained, the subspace sizes, and how strong the dissociations are."
},

"156019": {
  plain: "The models are vision models, 162 of them, not LLMs. It is known that very different vision models end up with similar representations. This paper asks what exactly is similar. For each model it takes how similar the model finds each pair of objects, splits that similarity pattern into a few readable dimensions, and counts how many other models have the same dimension. Dimensions found almost everywhere are called universal.",
  beats: [
    "A table. Each row is one vision model (8 of the 162 are drawn). Each column is one dimension, a property along which objects can be similar. A lit cell means: this dimension shows up in this model. Three columns are lit in almost every row. The rest are lit here and there. The pattern is schematic.",
    "Below each column a bar grows: how often this dimension reappears across models. Three bars are long. Their columns turn mint and get the label universal. The short violet ones are model-specific dimensions.",
    "What is special about the mint columns? Two findings on the right. They are easier to interpret and tied to concepts, not to low-level looks. And models with more universal dimensions are better at predicting two things from biology: the activity of macaque IT neurons and how similar humans judge objects to be.",
    "Inside the frame: 162 vision models, object similarity only. Outside: the cause. Architecture, objective, data, size and accuracy were all checked and none explains which models have universal dimensions. Language models were not studied."
  ],
  parts: [
    ["162 VISION MODELS (8 ROWS SHOWN) × DIMENSIONS · SCHEMATIC", "Rows: models with different architectures, objectives and training sets. Columns: dimensions, matched across models. The cells are not real data.", 0],
    ["HOW OFTEN EACH DIMENSION REAPPEARS", "For each dimension of a model, the share of other models that contain a matching one. The paper's measure of universality.", 1],
    ["universal", "A dimension that reappears in most models, whatever their training. The opposite is model-specific.", 1],
    ["162 models", "The size of the model zoo. The abstract does not list the models.", 2],
    ["macaque IT activity", "Recordings from inferior temporal cortex of monkeys, the brain area for object recognition. A standard target for testing vision models.", 2],
    ["human similarity judgments", "Behavioural data where people say which objects are alike. Models with more universal dimensions predict them better.", 2],
    ["more universal → better predicted", "A correlation across the 162 models. It does not show that universality causes brain-likeness.", 2]
  ],
  asks: [
    ["What is a \"non-negative dimension\" of similarity?", "Give each object a short list of scores that are zero or positive, such that two objects are similar when their lists overlap. Each score is a dimension, like \"is an animal\" or \"is round\". Non-negative makes them additive and easier to name, as in NMF."],
    ["How does this relate to universal SAE features?", "Same question, different unit. SAE universality compares directions in activation space across LLMs. This compares dimensions of the object-by-object similarity matrix, which needs no access to a shared basis, only the model's outputs for the same images."],
    ["So what makes a model more universal?", "Unknown. The obvious factors do not explain it. The paper's hint is that universal dimensions are the semantic, interpretable ones."]
  ],
  gaps: "which layer the similarities come from, the image set, the decomposition method, and how two dimensions are matched across models."
},

"148650": {
  plain: "This is a data-analysis method, not interpretability of a neural network. You have two tables about the same patients, for example lab values and imaging measures. Classical tools tell you which variables are shared between the two tables and which are private. This paper gives each variable one of three roles instead, by training small networks to predict each table from the other and reading off which inputs they need.",
  beats: [
    "Two columns of dots. Left, VIEW A: six variables a1 to a6. Right, VIEW B: six variables b1 to b6. Both are measured on the same people. The thin lines are relations hidden in the data. The box in the middle is all that existing methods say about a variable: shared or private.",
    "Gold pulses run from left to right, then from right to left: one network learns to predict B from A, a second one learns to predict A from B. Each input variable passes through a gate that training pushes towards zero unless the variable is needed. At the end a1, a2, b1 and b2 stay lit in mint: these can be predicted from the other side.",
    "The three roles, with labels on the right. Mint, a1 a2 b1 b2: mutually predictable. Blue, a3 and b3: auxiliary. They cannot be predicted from the other view, but the predictors need them as input. Dim, the rest: unpredictable, they neither help nor can be predicted.",
    "Inside the frame: synthetic data with known roles and real medical datasets, two views at a time. Outside: three or more views, and causal direction. Predictable does not mean caused by. The abstract gives no numbers."
  ],
  parts: [
    ["VIEW A / VIEW B", "Two sets of variables about the same samples. \"View\" is the usual word in multi-view learning.", 0],
    ["TOY EXAMPLE · 6 + 6 VARIABLES", "Twelve invented variables. The lines show which ones are related in this example.", 0],
    ["shared?  private?", "The coarse split of older methods such as CCA-style analyses: a variable either relates to the other view or not.", 0],
    ["predict B from A", "One half of the coupled problem. MPD (Mutual Predictability Decomposition) trains both directions together.", 1],
    ["mutually predictable", "Variables whose value can be inferred from the other view.", 2],
    ["auxiliary: needed to predict, not predictable itself", "Input-only variables. Remove them and the prediction of the mint variables gets worse, yet the other view says nothing about them.", 2],
    ["unpredictable", "Variables that play no part in cross-view prediction in either direction.", 2]
  ],
  asks: [
    ["What is a gated network here?", "A network whose inputs are each multiplied by a learned number between 0 and 1, with a penalty that keeps most gates at 0. After training, the open gates tell you which variables are used. It is feature selection made differentiable."],
    ["Can you give an example of an auxiliary variable?", "Invented one: a person's age may not be readable from a blood panel. But to predict a scan measure from the blood panel you need the age, because normal values change with age. Age is then auxiliary."],
    ["Is there a link to interpretability of models?", "Loose. The gates are like the learned masks used in circuit discovery: sparse, trained, read as \"this input matters\". The object explained is a dataset, not a model."]
  ],
  gaps: "the loss, how a variable is assigned to exactly one role, the medical datasets, and all scores."
}

});

RUSH.context({

"148874": {
  plain: "This is explainable AI for image classifiers, not LLM internals. A prototype explanation says \"this image is class X because this part looks like that typical part\". To find the typical parts, the prototypes, you normally search a set of real images. In medicine or other private domains you may have the trained model but not the images. This paper lets a generative model produce the prototypes, guided by the classifier alone.",
  beats: [
    "Middle: the glass slabs are the layers of a trained image classifier whose weights are fixed. The columns are parts of an input image. Left: a stack of cards, the real training or test images, with an arrow into the model. That is where prototypes usually come from. The red cross says these images are not available.",
    "The top layer of the classifier lights up gold: its weights are the only source of information. A generative model (gold label) is driven by them and outputs images. Three small grids appear on the right, one per class: the synthetic prototypes. The patterns in the grids are placeholders, not real outputs.",
    "The mint frame collects the result: a set of synthesised prototypes per class. The label on top of the classifier, \"looks like →\", is the form of the explanation: for a new image the model's prediction is explained by pointing to the prototype it resembles.",
    "Inside the frame: only a description of the framework. The abstract names no model, no dataset and no measurement. So how close the synthetic prototypes are to real data is open."
  ],
  parts: [
    ["TRAINING / TEST IMAGES", "The data the classifier was trained or validated on. Earlier post-hoc prototype methods search these images for the prototypes.", 0],
    ["not available", "The paper's setting: privacy or access rules forbid using the data. Only the trained model is given.", 0],
    ["FROZEN CLASSIFIER", "An already trained image classifier. No retraining, no change of weights.", 0],
    ["weights", "What the generation is conditioned on. The abstract says prototypes are synthesised \"directly from the frozen model's weights\".", 1],
    ["GENERATIVE MODEL", "An image generator such as a diffusion model or a GAN. The abstract does not say which, or where it was trained.", 1],
    ["CLASS 1 / 2 / 3 PROTOTYPE", "A typical image or image part for one class, as this classifier sees it. Here made by the generator, not cut from a real photo.", 1],
    ["SYNTHESISED · SCHEMATIC", "The output of ProDG: Data-Free Generative Prototypes. The pictures in the film are invented patterns.", 2]
  ],
  asks: [
    ["What is the nearest thing I know?", "Feature visualisation. Top-activating dataset examples need a dataset. Activation maximisation needs only the model: optimise an input until a unit fires. ProDG is the second kind, for class prototypes, with a generator to keep the images natural."],
    ["Is it truly data-free?", "For the classifier's data, yes. But a generative model was itself trained on images somewhere. The abstract does not discuss what that prior brings into the prototypes."],
    ["How would I know a synthetic prototype is right?", "You would check that the classifier responds to it as to real class members, and that explanations built on it match those built from real prototypes. The abstract reports no such test."]
  ],
  gaps: "the generative model, how the weights guide it, which classifiers and datasets, and every measurement."
},

"149108": {
  plain: "You have a list of human concepts with labels (an ontology) and a foundation model with its own learned features. Do the two fit? This paper describes one way they fail to fit. The model also uses a concept that is not on your list, and that hidden concept makes your known concepts relate to each other in ways that look contradictory. The paper calls this concept frustration, gives a similarity measure that detects it, and shows what adding the concept changes.",
  beats: [
    "Two mint balls: two concepts from the human list, A and B. The line between them is how they relate inside the model. Its label flickers between \"similar\" and \"opposed\". Looked at one way the two concepts go together, looked at another way they work against each other. The list alone cannot say which.",
    "A third ball appears on top in pink: a concept the model uses but nobody labeled. It is similar to A and opposed to B, while A and B are similar to each other. Go around the triangle and the three relations cannot all hold at once. That is the frustrated state. On the right: ordinary Euclidean similarity of the representations does not show this; the paper's task-aligned similarity does.",
    "The pink ball turns mint: the concept is added to the ontology and the triangle becomes consistent. The two bars on the right show the theory result. The best possible accuracy of a classifier that works through concepts splits into a part from the known concepts and a part from the unknown one. The bar lengths are schematic.",
    "Inside the frame: synthetic data and real language and vision tasks. Outside: concepts that do not follow the Gaussian assumption of the formula, and how to find out what the missing concept is. The method detects that one is missing; it does not name it."
  ],
  parts: [
    ["known concept A", "A concept with human labels, such as an attribute annotated in a dataset. Its direction in the model can be found with supervision.", 0],
    ["A ↔ B: similar or opposed?", "The relation between two concept directions. It should have one clear sign. Here it does not.", 0],
    ["unobserved concept", "A factor that shapes the model's representation and the task, but is absent from the human concept list.", 1],
    ["frustrated", "A physics word. Three magnets on a triangle that each want to point opposite to their neighbours cannot all be satisfied. Same here with concept relations.", 1],
    ["Euclidean similarity: no signal", "Plain cosine or distance between representations. The paper shows it cannot identify frustration.", 1],
    ["task-aligned similarity: detects it", "A similarity that weights directions by how much they matter for the prediction task. The abstract does not give the formula.", 1],
    ["added to the ontology", "The missing concept is given to the concept-based model as a new known concept. The representation reorganises and the conflict goes.", 2],
    ["SIGNAL FROM THE UNKNOWN CONCEPT", "The share of the best achievable accuracy that only the missing concept can provide. From a closed-form result for a linear-Gaussian model.", 2]
  ],
  asks: [
    ["Where would I meet this in LLM interpretability?", "When probe directions for labeled concepts behave oddly: correlated on one data slice, anti-correlated on another. The cause may be a third feature you have no probe for. An SAE is one way to look for such unlabeled features."],
    ["What is the linear-Gaussian model?", "A toy world for the proof: concepts are Gaussian variables, representations are linear functions of them plus noise. In that world the best classifier's accuracy can be written as a formula. Real models only approximate it."],
    ["What do I do if frustration is detected?", "Treat it as a sign the concept list is incomplete, and look for the missing concept. The paper shows that adding it helps. Finding it is left to you."]
  ],
  gaps: "the similarity formula, which foundation models and tasks, how the unsupervised representation is obtained, and effect sizes."
},

"150377": {
  plain: "This is a classifier for medical images, built to be interpretable, not an LLM. It is a concept bottleneck model: the image is first turned into named findings (concepts), and the diagnosis is computed only from those. Normal bottlenecks treat every concept as an independent dial. But medical concepts form a hierarchy: a nodule is one type of opacity. This paper places the concepts in hyperbolic space, where hierarchies fit, so the model can use these relations.",
  beats: [
    "Left to right: the medical image, then four concept bars (how strongly each finding is present), then the disease, predicted from the bars alone. The four concepts are an invented example. Nothing in this picture tells the model that \"nodule\" and \"mass\" are special cases of \"opacity\".",
    "On the right a disk appears: hyperbolic space, drawn the usual way. Each concept is now a point in it. \"opacity\" sits near the middle. The mint wedge that opens from it is its entailment cone: everything inside counts as a special case of it. \"nodule\" and \"mass\" lie inside. \"effusion\" is outside, an unrelated finding.",
    "A test that concept bottlenecks allow: a doctor overrules one concept. The gold bar: the doctor sets \"nodule\" to present. The \"opacity\" bar rises too, because a nodule implies an opacity, and the disease output is updated. The stat: tested on four medical image datasets.",
    "Inside the frame: four medical image datasets. Outside: concepts from other fields, and the size of the gains. The abstract says accuracy and intervenability are high and gives no numbers."
  ],
  parts: [
    ["MEDICAL IMAGE", "The input, for example an X-ray. The abstract does not say which imaging types the four datasets hold.", 0],
    ["CONCEPTS · TOY EXAMPLE", "The bottleneck: named findings predicted from the image. In a concept embedding model each concept is a vector, not one number; the bar shows its strength.", 0],
    ["DISEASE", "The final class, computed from the concepts only. So every diagnosis can be traced to findings.", 0],
    ["HYPERBOLIC SPACE · SCHEMATIC", "A curved space where room grows very fast towards the edge. Trees fit in it with little distortion: the root near the centre, leaves near the rim.", 1],
    ["entailment cone", "A cone that opens outward from a concept's point. A loss pushes child concepts into the cone of their parent.", 1],
    ["doctor sets nodule", "A concept intervention: a human replaces the model's value for one concept with the correct one.", 2],
    ["parent follows", "The film's picture of \"consistency under intervention\": related concepts and the diagnosis move with the corrected concept.", 2],
    ["4 datasets", "Four medical datasets, unnamed in the abstract, used for concept accuracy, disease accuracy and intervention tests.", 2]
  ],
  asks: [
    ["Why hyperbolic and not normal Euclidean space?", "In a tree the number of nodes grows exponentially with depth. In flat space the room grows only like a power of the radius, so deep trees get squeezed. In hyperbolic space the room also grows exponentially, so each branch has space."],
    ["How does this relate to feature geometry in LLMs?", "It is the built-in version of a question you ask after the fact: are hierarchical concepts arranged in a special geometry? Here the geometry is forced by the loss during training. Nothing is discovered in a trained model."],
    ["Where does the hierarchy come from?", "The abstract says the method avoids rigid rule priors and learns the disease-concept relations. It names a contrastive loss with positive and negative concepts and the cone loss. Whether a concept tree is given is not stated."]
  ],
  gaps: "the datasets, the backbone, where concept labels and hierarchy come from, how an intervention spreads to other concepts, and all numbers."
},

"150459": {
  plain: "The model here is a 1D CNN that classifies time series, such as vibration recordings of a machine, not an LLM. Concept extraction means: find recurring patterns in the network's latent space and show where in the input each pattern sits. For time series that \"where\" was only a time window. This paper also gives the \"where\" in frequency, which is how engineers think about vibration.",
  beats: [
    "Three wavy lines: a vibration recording from a bearing, the part that lets a shaft turn, with time running left to right. A CNN classifies it as healthy or faulty. The violet box is where an older concept method says the concept is: almost the whole recording. A fault vibrates all the time, so \"when\" tells you nothing.",
    "The gold ball is a Fourier transform, which rewrites a signal as a sum of frequencies. CENDRe first groups the CNN's latent vectors, one per time step, into clusters; each cluster is a concept. Then it takes the gradient of a concept's presence score and passes it through the Fourier transform. The chart on the right: x-axis frequency, y-axis how much the concept depends on that frequency. Two narrow peaks, schematic.",
    "The two peaks get labels: fault band. On real bearing data the frequencies CENDRe points to lie in the regions engineers inspect to diagnose faults. So the CNN reacts to the physically right part of the signal, and you can see it.",
    "Inside the frame: CNNs, synthetic benchmarks with known concepts, and one real bearing dataset. Outside: transformers, and transforms other than Fourier. The abstract gives no numbers for the real data."
  ],
  parts: [
    ["BEARING VIBRATION · TIME DOMAIN", "The raw input: sensor amplitude over time. Three traces are drawn; the abstract does not say how many channels.", 0],
    ["time-domain concept: almost everywhere", "The localisation an existing method gives: a mask over time steps. For a periodic fault pattern it covers nearly everything.", 0],
    ["Fourier transform", "An invertible map from time to frequency. Because it is differentiable, gradients on the input can be carried over to the frequency coefficients.", 1],
    ["CONCEPT LOCALISATION", "Gradient of the concept's presence score with respect to each frequency. The presence score compares latent vectors with the cluster prototype.", 1],
    ["NUMBER OF CONCEPTS CHOSEN AUTOMATICALLY", "Clustering runs in two stages. A silhouette score, which says how cleanly points fall into clusters, picks the number of concepts.", 1],
    ["fault band", "A frequency range where a damaged bearing is known to vibrate. It depends on the bearing's geometry and rotation speed.", 2],
    ["evidence that time-domain methods cannot give", "The claim from the abstract: frequency localisation lets you check the model against domain knowledge.", 2]
  ],
  asks: [
    ["How do these concepts compare with SAE features?", "Both are unsupervised units found in activations. Here they are cluster centres of per-timestep CNN latents, so each time step belongs to one concept. An SAE gives overlapping sparse directions. The clustering is simpler and coarser."],
    ["Why does a gradient through the Fourier transform work?", "The input can be written as the inverse transform of its frequency coefficients. So the concept score is also a function of those coefficients, and the chain rule gives a gradient for each one."],
    ["Was the correctness tested?", "On synthetic data with planted concepts. Recovering the concepts was on the level of other methods, and the importance scores per class were much more correct. On real data the check is agreement with engineering knowledge."]
  ],
  gaps: "which CNN layer is clustered, the bearing dataset, and the benchmark numbers."
}

});

RUSH.context({

"150809": {
  plain: "This is about generative models with a latent code (I read it as the VAE family), not about LLMs. You want one block of the latent code to hold a human concept, say the cell type, and a second block to hold everything else. A model can reconstruct the data perfectly and still smear the concept over both blocks. Then reading the concept block tells you only part of the story. This paper adds training terms that force the concept into its own block.",
  beats: [
    "Left ball: the data. Right ball: what the model generates. In between, the two boxes are the two parts of the latent code. Mint dots are variation that belongs to the concept, violet dots are all other variation. Both colours sit in both boxes, and the pink dashed line says the two boxes depend on each other. Still, reconstruction is fine.",
    "The gold label names the new training term. During training the dots sort themselves: mint dots move up into the concept latent, violet dots move down into the residual latent. The pink line is gone. Two pressures do this: keep the concept's information in the concept box, and make the two boxes statistically independent.",
    "The mint frame marks the outcome: the concept is localized in one box, and the generated data are as good as before. Second text: in a case study on recordings of neurons, the localized code lines up better with structured variation in the neural responses.",
    "Inside the frame: synthetic data, real datasets and one neural-data case study. Outside: many concepts at once, and how large the effect is. The abstract gives no numbers."
  ],
  parts: [
    ["data / generated", "An observation goes in on the left, is encoded into the two latents, and is decoded on the right. The abstract does not name the data types.", 0],
    ["CONCEPT LATENT", "The part of the latent code that should hold everything about the human concept, and nothing else.", 0],
    ["RESIDUAL LATENT", "The rest of the code: all variation in the data that is not the concept.", 0],
    ["● concept variation", "Differences between data points that are due to the concept. Each dot is a piece of that information, not a neuron.", 0],
    ["dependent", "The two latents share information. Knowing one lets you guess part of the other. That is the leak.", 0],
    ["concept information bottleneck", "An information bottleneck keeps only what is needed about a target and compresses the rest. Here an upper bound on it is used as a loss term.", 1],
    ["localized ✓ fidelity preserved", "The concept is in one block and samples still look like the data. The paper argues this, not accuracy alone, is the right test.", 2],
    ["neural-data case study", "An application to recorded brain activity. The abstract does not say which recordings or which concept.", 2]
  ],
  asks: [
    ["Why is good prediction of the concept not enough?", "A probe on the concept block can reach high accuracy while the residual block also contains the concept. Then an edit of the concept block changes only part of the concept. You see this as leakage in concept bottleneck models too."],
    ["How is this related to my work on LLM features?", "It is the disentanglement question: is a concept in one place or spread out? In an LLM you test it after training, with probes and ablation on a subspace. Here the separation is trained in, in a small generative model."],
    ["How is independence between the two blocks enforced?", "The abstract says the objective reduces dependence between the concept and residual latent. Common tools are a mutual-information penalty or an adversary. Which one is used is not stated."]
  ],
  gaps: "the model family, whether concept labels are used in training, the dependence penalty, the datasets, and all numbers."
},

"151003": {
  plain: "A concept bottleneck model classifies an image through a list of named concepts. The post-hoc kind needs no concept labels: it takes a pretrained vision-language model and scores each concept by how close the image embedding is to the embedding of the concept's name. This paper does the same in a hyperbolic embedding space, where concepts sit in a tree. The score becomes: how deep is the image inside the region that belongs to this concept?",
  beats: [
    "The disk is hyperbolic space, the dots are concept embeddings, the lines show the hierarchy: animal in the middle, bird and dog further out, sparrow, eagle, beagle and husky near the rim. A made-up tree. A normal bottleneck would treat these seven as seven unrelated axes and could say \"sparrow: yes, bird: no\".",
    "The gold dot is the embedding of one input image. The mint wedge is the entailment cone of \"sparrow\": the region of things that are sparrows. The image lies inside it. It then also lies inside the wider cones of \"bird\" and \"animal\", so exactly this path lights up. All other concepts stay at zero. No extra training was needed for this.",
    "A user corrects the model (gold ball): this is a beagle. The correction travels up the tree: beagle, dog, animal light up, and the bird branch is off. The number on the right: with few active concepts, HypCBM is about as accurate as Euclidean post-hoc models that were trained on 20× more data.",
    "Inside the frame: post-hoc concept bottlenecks in the sparse regime, where only a few concepts may be active. Outside: dense settings, and concept sets with no hierarchy. \"Rivals\" means about equal, not better."
  ],
  parts: [
    ["CONCEPT TREE IN HYPERBOLIC SPACE · TOY EXAMPLE", "Concept embeddings from a model whose embedding space is hyperbolic. General concepts lie near the centre, specific ones near the rim.", 0],
    ["animal / bird / sparrow", "Three levels of one branch. In a hierarchy every sparrow is a bird and every bird is an animal.", 0],
    ["image", "The embedding of the input image in the same space as the concepts. It is as specific as a leaf, so it lies near the rim.", 1],
    ["sparse, hierarchy-aware activations", "Concept activation = margin of inclusion: how far inside a concept's entailment cone the image lies. Outside the cone the activation is zero.", 1],
    ["user: it is a beagle", "A test-time intervention on one concept. An adaptive scaling rule spreads it to the ancestors so that the tree stays consistent.", 2],
    ["20×", "The Euclidean post-hoc models it is compared with used twenty times more training data. The comparison holds in sparse regimes.", 2]
  ],
  asks: [
    ["What is \"asymmetric\" about the containment?", "Cosine similarity is symmetric: sparrow is as close to bird as bird is to sparrow. Containment has a direction: sparrow lies in the cone of bird, bird does not lie in the cone of sparrow. That direction is what a hierarchy needs."],
    ["How does this compare with a sparse autoencoder?", "Both give sparse, named activations. An SAE learns its dictionary and gets names afterwards. Here the dictionary is a list of words placed by a pretrained model, and sparsity comes from the geometry: most cones do not contain the image."],
    ["How is it different from the other hyperbolic concept paper?", "The medical one trains a model with a cone loss. This one trains nothing for the concepts. It reads the cones of an existing hyperbolic embedding at test time."]
  ],
  gaps: "which hyperbolic vision-language model, where the concept tree comes from, the datasets, and the accuracy numbers."
},

"151393": {
  plain: "This is explainable AI for image classifiers, used as a black box. Concept-based methods give each concept, such as an object, one importance number. This paper says one number hides how the concept is used. It splits the concept's predictive information into three parts: what the concept tells the model alone, what the surroundings would tell it anyway, and what appears only when concept and surroundings are seen together.",
  beats: [
    "The grid is an image: a bright object in the middle, a band of background at the bottom. A standard concept method lights up the object and returns one bar: its importance. The bar would look the same for a model that recognises the object anywhere and for a model that needs the object on exactly this background.",
    "Now two regions are framed: the concept (mint, the object) and its visual context (blue, the background). IDEA models them together. Three bars replace the one. UNIQUENESS: information only the concept gives. REDUNDANCY: information both give. SYNERGY: information that exists only when both are present. In this toy case synergy is the longest bar.",
    "The pink frame marks the diagnosis: high synergy. The classifier's use of this concept depends on the context. A single importance score cannot show that. The bar lengths are schematic.",
    "Inside the frame: controlled tests and real-world settings, with only input-output access to the classifier. Outside: explaining one single image, since IDEA is a statement over a whole dataset, and more than one context region. No numbers in the abstract."
  ],
  parts: [
    ["TOY EXAMPLE · OBJECT ON A BACKGROUND", "A drawn image standing in for a dataset of images that contain the concept in some surrounding.", 0],
    ["CONCEPT IMPORTANCE: ONE SCALAR", "What existing concept-based explanations report: one global score per concept for a class.", 0],
    ["concept / context", "Concept: the image region or visual pattern being audited. Context: the rest of the image around it.", 1],
    ["UNIQUENESS · CONCEPT ALONE", "Predictive information about the model's output that is in the concept and not in the context.", 1],
    ["REDUNDANCY · SHARED WITH CONTEXT", "Information that concept and context both carry. Either one would be enough to get it.", 1],
    ["SYNERGY · ONLY TOGETHER", "Information that neither part carries alone. Textbook case: XOR, where each input alone says nothing and both together say everything.", 1],
    ["context-dependent reasoning: invisible to a scalar score", "The use the paper proposes: flag concepts that the classifier relies on only in a certain setting, a sign of a shortcut.", 2]
  ],
  asks: [
    ["Where does the three-way split come from?", "From partial information decomposition, a branch of information theory. It splits the information two sources give about a target into unique, redundant and synergistic parts. Here the sources are concept and context, the target is the classifier's output."],
    ["How is this different from feature interaction scores?", "A Shapley interaction gives one signed number for a pair. This gives three non-negative parts, and it separates \"they overlap\" (redundancy) from \"they need each other\" (synergy). A single interaction number mixes the two."],
    ["How do they get concepts without annotations or internals?", "The abstract says no task-specific concept labels and no access to classifier internals are needed. How concepts are then found and removed from images is not stated."]
  ],
  gaps: "how concepts and context are defined and estimated, which estimator of the three parts is used, the models and datasets, and all numbers."
},

"151556": {
  plain: "This is an interpretable video classifier, not an LLM. A concept bottleneck model predicts the class only from scores of named concepts. For one image that is a list of scores. For a video the order matters: \"jump\" before \"hoop\" is not the same as after. This model keeps one score per concept and per frame, and lets a small transformer look along time, separately for each concept. The concept names come from a vision-language model, not from human labels.",
  beats: [
    "Top: eight video frames. Below, a table with three rows, one per concept (ball, jump, hoop), and one column per frame. This is a made-up example. In this first picture every row has one flat colour: an image-style bottleneck averages over the video and keeps one score per concept. When things happened is lost.",
    "The table turns mint and now differs from cell to cell: each cell is how strongly that concept is present in that frame. \"jump\" is bright only in the middle frames. The gold arcs are self-attention, and each arc stays inside one row: a concept's frames attend to other frames of the same concept. So the model can learn when a concept returns. Rows are not mixed.",
    "The mint frame picks out two cells in the \"jump\" row. The arrow goes to the predicted class, and the text below it is the explanation: the class is \"dunk\" because \"jump\" fires in those frames. Top right: the concepts were proposed by a vision-language model from the training videos, with no manual labeling.",
    "Inside the frame: several video benchmarks, concepts found by a VLM. Outside: whether humans agree the concepts are sensible, and equal accuracy with black-box video models. The gap gets smaller but remains. No numbers in the abstract."
  ],
  parts: [
    ["VIDEO FRAMES", "The input video, sampled into frames or short clips. Eight are drawn.", 0],
    ["CONCEPT × FRAME · TOY EXAMPLE", "The bottleneck of the model: a table of concept activations over time. Every later computation sees only this table.", 0],
    ["ball / jump / hoop", "Object and action concepts given as text. Invented here; the real sets are extracted per class from training videos.", 0],
    ["one score per concept: no time", "A global concept bottleneck: concept scores pooled over the whole video. The baseline the paper improves on.", 0],
    ["attention inside one concept row", "Per-concept temporal self-attention. Each concept has its own sequence over time, so an attention weight reads as \"this concept at time t looks at time s\".", 1],
    ["class: dunk", "The video label, predicted from the concept table after the temporal attention. Toy label.", 2],
    ["because 'jump' fires in frames 4–5", "The form of explanation the model gives: which concept, and when. Frame numbers are from the toy example.", 2],
    ["CONCEPTS FOUND BY A VLM · NO MANUAL LABELS", "A class-conditioned discovery module: a vision-language model is asked, per class, for object and action concepts seen in the training videos.", 2]
  ],
  asks: [
    ["Why keep the attention inside one concept?", "If attention mixed rows, a cell after the layer would be a blend of many concepts and would lose its name. Staying inside a row keeps every value tied to one concept, so the explanation remains readable."],
    ["Where do the per-frame scores come from?", "The abstract says \"temporally grounded concept activations\" and does not say how. The common way is the similarity of a frame embedding and the concept's text embedding in a CLIP-style model. That is my assumption."],
    ["Is this mechanistic interpretability?", "No. It is interpretable by design: you build a model whose middle layer has named units. It tells you nothing about how a standard video model works inside."]
  ],
  gaps: "how frame-level concept scores are computed, which VLM and benchmarks, how the classes are read out, and all accuracy numbers."
}

});
