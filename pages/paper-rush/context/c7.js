"use strict";
/* Group 7: the words beside the films of scenes/g7.js. See SCENES.md, "The words beside the film". */
RUSH.context({

"151875": {
  plain: "The model here is CLIP on images, not an LLM. A concept bottleneck model (CBM) classifies in two steps: first score a list of named concepts, then a linear layer from the scores to the class. Usually an LLM writes the concept list without seeing the images. MOSAIC instead learns the concepts as vectors in CLIP's image-embedding space, keeps them close to the text vectors of the class names, and gives them names only at the end.",
  beats: [
    "Left: six violet squares, each is the CLIP embedding of one training image. Right: the pink balls are concepts that an LLM wrote as text, such as \"has a red beak\". The dashed lines with a cross say the match is bad: the list was written without looking at these images, so it misses what separates the classes in this dataset.",
    "The pink balls are replaced by mint ones: concept vectors that are learned. The mint lines are the soft assignment: each image is connected to a few concepts, with weights. Optimal transport computes these weights. The gold balls on the right are CLIP text embeddings of the class names. The dashed gold lines tie every concept to nearby classes so it cannot drift to something meaningless.",
    "Each learned concept now has a name. A vision-language model looked at the concept after training and wrote the name. The four names are invented for the picture. Right: accuracy gain over plain zero-shot CLIP, and how small the concept layer can be made compared with the full CLIP vector.",
    "Inside the frame: five datasets, CLIP backbones. Outside: the settings where MOSAIC stays below a supervised linear probe, and whether a person agrees with the names the VLM gave."
  ],
  parts: [
    ["IMAGE EMBEDDINGS", "One vector per image, the output of the frozen CLIP image encoder. Everything in this paper happens on these vectors, not on pixels.", 0],
    ["LLM-WRITTEN CONCEPTS", "The usual way to get a concept list: ask an LLM which attributes describe each class, then embed the text with CLIP. No image is used.", 0],
    ["LEARNED CONCEPTS", "Vectors in the same space as the image embeddings, found by the training. Think of them as cluster centres that an image can belong to several of.", 1],
    ["soft assignment", "A weight for each image and concept pair. Optimal transport spreads the images over the concepts so that every concept gets an equal share. No concept can stay empty or take everything.", 1],
    ["CLASS-TEXT ANCHORS", "CLIP text embeddings of the class names. A loss keeps each learned concept tethered to them. This is the \"text-anchored\" in the title.", 1],
    ["NAMED BY A VLM · TOY EXAMPLE", "After training, a vision-language model writes a name for each concept. The abstract does not say what it is shown. The names here are made up.", 2],
    ["+5.2 to +24.4", "Top-1 accuracy points above zero-shot CLIP, the range over the five datasets.", 2],
    ["2.5%", "The smallest bottleneck that still works, as a share of the size of the dense CLIP embedding.", 2]
  ],
  asks: [
    ["How is this different from an SAE on CLIP?", "Both learn a sparse dictionary over CLIP image vectors without concept labels. An SAE is trained to reconstruct the vector. Here the assignment comes from optimal transport and the concepts are pulled towards class-name text, so they are built for classification."],
    ["What is optimal transport doing here?", "It is the cheapest way to move a pile of sand into a set of holes of fixed size. The images are the sand, the concepts are the holes. Fixed hole sizes (\"balanced marginals\") force every concept to be used."],
    ["Why compare with a linear probe?", "A linear probe on the full CLIP vector, trained with labels, is the best a linear readout can do. A CBM usually loses accuracy against it. MOSAIC reaches it on most settings."]
  ],
  gaps: "which CLIP models, how many concepts, the exact form of the anchoring loss, and what the VLM sees when it names a concept."
},

"151967": {
  plain: "This is not about LLMs. The models predict a clinical outcome from a patient record: a table of measurements over time. The paper trains an SAE on the hidden representations of such a frozen model, with one change: each latent has a built-in shape. It is active in a window of time and it involves a few named variables. So a latent reads as \"lactate and SpO2, around hour 4\".",
  beats: [
    "The grid is one patient record. Rows are measured variables, columns are time steps. The pink brightness is a standard attribution map: one importance score per cell for the model's prediction. It looks like noise. No block in time, no group of variables, and the next patient gives a new map.",
    "The same grid, now showing one latent of the new dictionary. The mint curve on top is a Gaussian bump over time: when this concept is active. The small squares on the right mark which variables take part: here lactate and SpO2. Both the bump and the variable list are learned parameters of that latent.",
    "A second concept appears with its own bump, later in time, and other variables. The dictionary is shared by all patients. The gold arrow is the selector: a separate small module that picks which concepts matter for the prediction of this one patient.",
    "Inside the frame: five backbone models, two hospital datasets, three tasks each. Outside: the abstract gives no faithfulness numbers, and no doctor checked that the concepts make clinical sense."
  ],
  parts: [
    ["ONE PATIENT RECORD · TOY EXAMPLE", "Electronic health record as a variables-by-time table. The six variable names and all values are made up for the picture.", 0],
    ["PER-CELL ATTRIBUTION", "What methods such as Integrated Gradients give: a score for every cell of the input, computed for one patient and one prediction.", 0],
    ["ONE CONCEPT OF THE DICTIONARY", "One SAE latent. The SAE is trained on the representations of the frozen prediction model, so there is a separate dictionary for each backbone.", 1],
    ["WHEN: a time island", "A Gaussian bump on the time axis with a learned centre and width. The latent can only be active inside it. A latent may have several islands.", 1],
    ["WHICH variables", "A sparse vector over the input variables, learned for each latent. It says which measurements this concept is made of.", 1],
    ["CONCEPTS SHARED ACROSS PATIENTS", "The same dictionary is used for every patient. Only which entries are active changes.", 2],
    ["selector", "A module trained separately from the SAE. Input: the concepts. Output: which ones drive this patient's prediction. So learning concepts and attributing to them are two steps.", 2],
    ["5 BACKBONES · MIMIC-III + MIMIC-IV", "Five architectures of the prediction model. MIMIC is a public database of intensive-care records from one US hospital.", 2]
  ],
  asks: [
    ["How is this different from a normal SAE?", "A normal SAE latent is a free direction and you find out later when it fires. Here the \"when\" and the \"which variables\" are part of the latent's parameters, so every latent can be read as a clinical pattern without an autointerp step."],
    ["Where do the activations come from?", "From a frozen model that was trained to predict an outcome from the record. The abstract says the five backbones use different representation strategies, but not which layer the SAE reads."],
    ["Why a separate selector?", "An SAE trained for reconstruction says what is represented, not what the prediction uses. The selector answers the second question on its own, so the dictionary is not bent towards one task."]
  ],
  gaps: "which five backbones and which three tasks, which layer the SAE reads, how the selector is trained, and every number."
},

"153466": {
  plain: "This is not about LLM internals. A concept-based model predicts named concepts first and the label from them, so it needs data where every concept is annotated. Hospitals have such annotations only for some concepts and cannot share patient data. Federated learning trains one shared model by exchanging updates instead of data. This paper makes that work when each site knows different concepts and the list of concepts grows over time.",
  beats: [
    "Left: three hospitals. The four dots in each card are the four concepts; a gold dot means this site has labels for that concept. A has concepts 1 and 2, B has 3, C has 4. Right: the shared model. The input goes into four concept slots (the bars), and the label is computed from the slots. The bars are empty: no site can train all of them alone.",
    "Gold orbs fly from each hospital to the slot of the concept it has labels for. An orb is a model update for that concept, not patient data. The bars fill one by one. When a concept arrives that the model has no slot for, the architecture gets a new slot. Standard federated learning assumes a fixed architecture, so this is the new part.",
    "Hospital A lights up and sends one of its own inputs through the shared model. All four bars are filled, also concepts 3 and 4, which A never labelled. The arrow points at concept 4. A gets an explanation in terms of concepts that only other sites could teach.",
    "Inside the frame: concept sets that change across sites and over time. Outside: the abstract has no accuracy numbers, and it beats fixed baselines only on average."
  ],
  parts: [
    ["HOSPITAL A / HOSPITAL B / HOSPITAL C", "Three data owners (clients in federated learning). Each keeps its data. The hospital setting is the example in the film; the abstract says only \"institutions\".", 0],
    ["GOLD = CONCEPTS THIS SITE HAS LABELS FOR", "Concept supervision is distributed: each site has annotations for a different subset of the concepts.", 0],
    ["SHARED CONCEPT MODEL", "One concept-based model for all sites: input, then one score per concept, then the label from the scores. The server combines the sites' updates into it.", 0],
    ["concept 1", "One slot of the bottleneck. The bar is the predicted value of that concept for the current input.", 0],
    ["LABEL", "The final task prediction, computed only from the concept scores.", 0],
    ["never labelled at A", "Concept 4 was annotated only at Hospital C. The shared model still predicts it on A's input.", 2]
  ],
  asks: [
    ["What is sent between a hospital and the server?", "The abstract says concept-level information is aggregated and privacy is preserved. In federated learning that normally means weight updates. The exact content of the message is not in the abstract."],
    ["Why is a growing architecture a problem?", "Federated averaging adds up weight tensors of the same shape from all clients. If one client has a concept head the others lack, the shapes no longer match. The method has to handle that."],
    ["What is \"intervention effectiveness\"?", "In a concept model a person can correct a wrong concept score by hand and the label updates. The paper checks that this still helps as much as in a model trained with all concept labels in one place."]
  ],
  gaps: "what exactly is aggregated, how a new slot is added, which datasets and how many sites, and all numbers."
},

"153644": {
  plain: "This is interpretable image classification, not LLM internals. A prototypical part network (ProtoPNet) classifies a bird by comparing image patches with stored prototype patches: \"this looks like that\". Each class learns its own prototypes, so the wing prototypes of 200 bird species have no relation to each other. The paper adds a second level, one shared prototype per body part, and uses hyperbolic geometry to place the class prototypes under it.",
  beats: [
    "The circle is the prototype space of a ProtoPNet. Each violet dot is one learned prototype: a vector that stands for a patch type, such as the yellow wing of one species. \"yellow wing\" and \"striped wing\" sit far apart, with unrelated dots between them. The pink number is the overlap with the true part hierarchy for existing ProtoPNets.",
    "Two gold dots appear near the centre: shared prototypes for \"wing\" and \"head\". Each opens a gold wedge towards the edge, its entailment cone. A loss moves every class-specific prototype into the cone of its part. The dots turn mint when they arrive. Now both wing prototypes are inside the wing cone.",
    "The same picture next to the measured result. Overlap with the part hierarchy goes from 11% to 75%, and classification accuracy rises by up to 10 points.",
    "Inside the frame: two datasets, four ProtoPNet variants, four backbones. Outside: the interpretability metrics were reported for birds only, and nobody tested data where objects have no clear parts."
  ],
  parts: [
    ["PROTOTYPE SPACE", "The feature space after the image backbone. Patches and prototypes are vectors here. The circle is a 2D drawing of hyperbolic space (a Poincaré disk): centre is general, edge is specific.", 0],
    ["yellow wing / striped wing", "Two class-specific prototypes. Each is learned for one bird class and matches a patch type in training images. The names are for the picture.", 0],
    ["PART-HIERARCHY OVERLAP (IoU)", "Intersection over union between the hierarchy the prototypes form and the true grouping by body part. 100% would mean every prototype sits under the right part.", 0],
    ["wing", "A shared prototype: one vector for a part that occurs in all classes. This level is new in the paper.", 1],
    ["entailment cone", "The region \"behind\" a point as seen from the centre of hyperbolic space. Anything inside counts as a special case of that point. The loss is zero when the child is inside.", 1],
    ["ACCURACY: UP TO +10 POINTS", "Best-case gain in classification accuracy over the ProtoPNet variant it is added to.", 2]
  ],
  asks: [
    ["Why hyperbolic space and not normal Euclidean space?", "A tree needs room that grows very fast with depth: each node has many children. Hyperbolic space has that property, the area near the edge of the disk is huge. So trees fit with little distortion."],
    ["How does the model know which patch is a wing?", "During training a vision foundation model gives each patch a pseudo part ID. A contrastive loss uses these IDs so that the shared prototypes do not all collapse onto one part. At inference this helper is not needed."],
    ["How does this relate to what I do with LLMs?", "A prototype is close to a dictionary feature: a vector with a meaning. The idea that a general feature should geometrically contain its special cases is the same question as feature splitting and hierarchy in SAEs."]
  ],
  gaps: "which foundation model gives the patch IDs, how many shared prototypes, and how the true part hierarchy for the IoU is defined."
},

"154045": {
  plain: "This is about image classifiers with a concept bottleneck (CBM), not LLMs. A CBM first scores named concepts and then predicts the class from the scores. People often say this also makes the model more robust, and published results contradict each other. The paper says they measured different things. It builds one test bench where two kinds of disturbance are applied separately, to a CBM and to a standard classifier.",
  beats: [
    "Left: the input image. Middle: four concept bars, the bottleneck; a long bar means the concept is predicted as present. Right: the class, computed only from the bars. You can read why the model says class A. The gold question on top is the open one: is this model harder or easier to break than a normal classifier?",
    "Two attacks. ① The gold dots circling the image are a geometric perturbation: the image is shifted a little in the latent space of a generator, a continuous change. The bars wobble. ② The top bar is set by force from high to low: a semantic intervention, one concept flipped. The class changes to B.",
    "The pink frame moves from the image onto the concept bars. It marks where the model is sensitive. With a bottleneck the weak point is not gone, it sits in a different place. How much depends on how similar the classes are and how many concepts there are.",
    "Inside the frame: two image datasets, with perturbations made by a generator. Outside: natural corruptions such as blur or weather, and the size of the effects. The abstract has no numbers."
  ],
  parts: [
    ["CONCEPT BOTTLENECK · TOY EXAMPLE", "Image, then concept scores, then class. The four concepts and their values are made up for the picture.", 0],
    ["MORE ROBUST? / LESS ROBUST?", "Earlier papers report both. The authors' claim is that these papers used different meanings of robust and different perturbations.", 0],
    ["① GEOMETRIC latent shift", "A small continuous move of the input in the latent space of a generative model. The picture changes slightly; the meaning should stay.", 1],
    ["② SEMANTIC flip", "A discrete change in concept space: one concept is switched, the rest stays. Only a model with a concept layer has this handle.", 1],
    ["class B", "The prediction after the flip. One wrong concept can be enough to change the class.", 1],
    ["SENSITIVITY SHIFTS · NOT REMOVED", "The main finding. A CBM can be more stable under one perturbation type and less under the other.", 2],
    ["DEPENDS ON: class similarity · vocabulary size", "Two task conditions the paper varies: how close the classes are in meaning, and how many concepts the bottleneck has.", 2]
  ],
  asks: [
    ["What does \"certified\" robustness mean here?", "Randomized smoothing: add random noise to the input many times and take the majority vote. Statistics then give a radius inside which the vote cannot change. The paper applies this in latent space and in concept space."],
    ["Why would a bottleneck move the weak point?", "The class is a function of a few concept scores. Input noise that leaves the scores alone is harmless. But anything that changes one score passes straight to the class, with nothing else to vote against it."],
    ["What is the link to my work?", "A CBM is a model with a readable layer built in, like forcing the computation through SAE latents. The paper's warning carries over: a readable layer is also a small attack surface."]
  ],
  gaps: "which generator, which CBM variants, how large the perturbations are, and in which regime the CBM wins."
},

"154523": {
  plain: "This is automated neuron labelling for vision models, the image version of autointerp. Existing tools pick the best word from a fixed list, so they can only say words that are on the list. LINE runs a loop instead: an LLM proposes a concept as text, a text-to-image model draws it, the images go through the vision model, and the neuron's activation is the score. The LLM sees the scores and proposes again.",
  beats: [
    "Right: the glowing ball is one neuron of a vision model, and the bar beside it shows how strongly it fires. Left: the label a vocabulary-based method gives it, \"dog\". Images of a dog make the neuron fire only weakly: the bar is low and pink. The best word on the list is not what this neuron responds to.",
    "The loop, left to right. The box holds the concept the LLM proposes. The three tiles are images drawn for that text by a text-to-image generator. They are fed to the vision model and the bar shows the neuron's activation. The gold curve brings the result back to the LLM. The text changes from \"dog\" to \"wet dog\" to \"wet fur\" and the bar grows each round.",
    "The loop has ended on \"wet fur\" with a high mint bar. Below: how much better the labels predict the neuron's activation than earlier methods, measured as AUC, and how many of the final concepts are not in the large predefined vocabularies.",
    "Inside the frame: two datasets and several architectures. Outside: concepts that an image generator cannot draw well, and neurons that respond to several unrelated things."
  ],
  parts: [
    ["ONE VISION NEURON", "One unit in an image model. The method is black-box: it only needs the neuron's output for a given image, no gradients and no weights.", 0],
    ["ACTIVATION", "How strongly the neuron fires on the current images. This number is the only feedback the loop gets.", 0],
    ["CONCEPT LABEL · TOY EXAMPLE", "The text description currently proposed for the neuron. The LLM writes it. \"dog\", \"wet dog\" and \"wet fur\" are invented for the film.", 0],
    ["best word in a fixed vocabulary", "How earlier labelling methods work: score every word of a predefined list against the neuron and keep the top one.", 0],
    ["TEXT-TO-IMAGE", "A generator that turns the proposed text into a few test images. This replaces searching a dataset for matching photos.", 1],
    ["activation history", "The list of all concepts tried so far with the activation each one got. It is put into the LLM prompt for the next proposal.", 1],
    ["+0.11", "Best-case gain in AUC on ImageNet. AUC here asks: does the label separate images where the neuron fires from images where it does not?", 2],
    ["27%", "Average share of final concepts that the predefined vocabularies do not contain.", 2]
  ],
  asks: [
    ["How is this different from autointerp on SAE latents?", "Autointerp shows an LLM the top-activating examples once and asks for a description. Here the LLM also designs the next test, and the stimuli are generated, not taken from a dataset. It is an experiment loop, not one reading."],
    ["Does it need an SAE?", "No. It labels raw neurons of the vision model. The history of tried concepts shows when one neuron fires for several unrelated things, and the paper uses it to evaluate polysemanticity."],
    ["Why would generated images be a fair test?", "Because the concept is controlled: you can draw \"wet fur\" without a dog. The risk is the other side. The generator has its own style and gaps, so a neuron may react to that."]
  ],
  gaps: "which LLM and image generator, how many rounds and images per round, and exactly how the AUC is computed."
},

"154727": {
  plain: "You have activations of a model and a question about it in plain language: was there a hidden hint in the prompt? Usually an agent answers by running probes and SAE lookups by hand. This paper trains one system for it. An encoder turns the activations into a short list of active concepts. A decoder, a language model, reads only that list and must answer. Both are trained together, so the concepts are shaped by what the decoder needs.",
  beats: [
    "Left: the subject model, the network being studied, drawn as a stack of layers over three tokens. Its activations go as a beam into the encoder (the prism). The fan of dots is the encoder's concept dictionary. Right: a question to the decoder about the subject model. So far the answer is \"?\".",
    "One activation in the subject model is picked (gold) and sent through the encoder. Three concepts light up in mint; the rest stay zero. Those three are the sparse concept list. They fly to the decoder, and this list is all the decoder receives. From it the decoder writes the answer.",
    "Bottom right: a schematic curve. Left to right is more training data, up is the auto-interp score of the bottleneck concepts. It rises. The label on top lists what the trained system could detect in the subject model.",
    "Inside the frame: the training recipe, pretraining on unstructured data and then finetuning on questions. Outside: any score, the name of the subject model, and what information is lost in the short list."
  ],
  parts: [
    ["SUBJECT MODEL", "The network whose internals are read. The abstract does not name it. Jailbreaks and user attributes suggest an LLM, but that is my reading.", 0],
    ["activations", "Internal vectors of the subject model on some input. They are the only input of the encoder.", 0],
    ["ENCODER", "Maps an activation to a wide vector where only a few entries are non-zero. Same shape as an SAE encoder, but trained with a different loss.", 0],
    ["DECODER · TOY EXAMPLE", "A language model that gets the concept list and a question and writes the answer. The question shown is a made-up example.", 0],
    ["SPARSE CONCEPT LIST / the only message", "The few active concepts with their values. This is the communication bottleneck: the decoder never sees the raw activation.", 1],
    ["AUTO-INTERP SCORE", "How well a text description of a concept predicts when it fires. Measured on the bottleneck concepts. The curve is schematic.", 2],
    ["DETECTS: jailbreaks · secret hints · implanted concepts", "Downstream tests named in the abstract. The system also surfaces latent user attributes.", 2]
  ],
  asks: [
    ["How is this different from an SAE?", "An SAE is trained to reconstruct the activation. Here the loss is on the decoder: it must predict the subject model's behaviour from the concepts. So a concept is kept if it helps to predict behaviour, not if it helps to rebuild the vector."],
    ["Why force everything through a short list?", "Without the bottleneck the decoder could read the raw activation and you would get an answer with no explanation. With it, every answer comes with the few concepts it was based on, and you can inspect those."],
    ["What is the pretraining on unstructured data?", "The abstract says the assistant is trained to predict model behaviour from activations. So no question-answer labels are needed at this stage, only text and the subject model. Questions come in the finetuning."]
  ],
  gaps: "the subject model and layer, the size of the concept list, what the decoder is, the exact pretraining target, and all scores."
},

"155100": {
  plain: "The models here are vision transformers (DINOv2, ViT-MAE, ViT-B/16), not LLMs. The image is cut into patches, each patch is a token, like words in a sentence. The task is the one you solve with SAEs: break the patch activations into sparse, single-meaning concepts. Older tools for this were made for CNNs and need class labels. PLACE works on the patch tokens directly, with no labels, and is faster than an SAE.",
  beats: [
    "Left: one image as the vision model sees it, a 9 by 9 grid of patch tokens. The pink box is what older concept extractors do: cut out a region, blow it up to full size and feed it in again. Right: the result. The model now sees only this crop. In a transformer every patch attends to all others, so the activations of the crop are not those of the original image.",
    "PLACE keeps the full grid. The mint glow shows one extracted concept and on which patches it is active. Right: the Gram matrix, one row and one column per patch; each cell is the inner product of two patch activations. The loss asks that this matrix stays the same when the activations are rebuilt from the concepts.",
    "Bars: time to extract the concepts, with PLACE set to 1. An SAE takes about 11 times longer, the label-supervised KL method about 20 times. On top: how sparse the concept activations are, as a Gini score.",
    "Inside the frame: three ViT backbones, two image datasets. Outside: tasks that need every pixel, such as segmentation, and whether people find the concepts meaningful."
  ],
  parts: [
    ["ONE IMAGE = 9 × 9 PATCH TOKENS", "A ViT splits the image into a grid of patches and makes one token of each. The real grid is larger; 9 by 9 is for the drawing.", 0],
    ["VISION FOUNDATION MODEL", "A large pretrained image encoder used frozen, such as DINOv2. The concepts are extracted from its patch-token activations.", 0],
    ["CROP + RESIZE", "The older recipe from CNN work: take image crops as the units that concepts are built from. The label below it says what is lost.", 0],
    ["ONE CONCEPT, ON NATIVE PATCHES", "One direction of the learned decomposition and its strength on each original patch. Compare it with the activation map of one SAE latent.", 1],
    ["GRAM MATRIX: PATCH × PATCH", "All pairwise inner products of the patch activations. It stores the geometry: which patches are similar to which.", 1],
    ["kept equal before and after", "The Gram matrix of the original activations and that of the activations rebuilt from the concepts are pushed to match.", 1],
    ["EXTRACTION TIME (PLACE = 1×)", "Relative compute time to get the concepts. KL is the older method that backpropagates through a classifier head.", 2],
    ["GINI SPARSITY UP TO 0.933", "Gini index of the concept activations: 0 means all equal, 1 means one entry holds everything.", 2]
  ],
  asks: [
    ["Why does matching a Gram matrix replace labels?", "A linear classifier head only uses inner products with the activations. If all inner products between patches are kept, its outputs cannot move far. The abstract says the Gram loss controls the downstream KL divergence in this way."],
    ["How is this different from an SAE on ViT activations?", "Same goal, same input. The abstract compares only speed and sparsity with SAEs: about 11 times faster. It does not say what the decomposition is, so I cannot tell you how the two differ inside."],
    ["What does \"faithful\" mean here?", "That the concepts carry what a classifier on top of the model needs. The check: concepts found without labels are up to 0.923 cosine-similar to concepts found with classifier supervision."]
  ],
  gaps: "the form of the decomposition (it is not said to be an SAE), which layer, the number of concepts, and the hardware behind the timings."
}

});

RUSH.context({

"155426": {
  plain: "The model is a vision-language model: an LLM that gets image patches as extra tokens. In the hidden states of those vision tokens, what the object is, where it is and how far it is are mixed in one dense vector. NeuronEye builds a sparse dictionary over these states, as you would with an SAE, and then uses it at inference: the question selects a group of features, and their content is written back into the vision tokens. The VLM stays frozen.",
  beats: [
    "The glass slabs are the layers of a frozen VLM. The columns are tokens: four image patches (\"img\"), then the question \"which is closer?\". Light runs up all columns as the model computes. The answer at the top right is wrong. Spatial questions like this are a known weak spot of VLMs.",
    "The gold node on the \"closer\" column is the question switching on one group of dictionary features, here \"depth\". The gold arcs go from it to two image tokens: these are the patches where that concept is found. Mint light runs up these two columns: the selected evidence is added back into their hidden states. The pink cross on the first image token is the suppression step. The answer turns correct.",
    "The bars are accuracy gains in points on Qwen2.5-VL-7B. CV-Bench overall gains about 3, its Distance part about 10, and BLINK Multi-view about 8. All of it happens in one forward pass.",
    "Inside the frame: two VLMs of 7B size and two benchmarks of spatial reasoning. Outside: larger VLMs and tasks that are not spatial."
  ],
  parts: [
    ["FROZEN VLM · TOY EXAMPLE", "A vision-language model with unchanged weights. The real models have hundreds of image tokens; four are drawn. The question is a made-up example.", 0],
    ["img", "One vision token: the hidden state of one image patch inside the language model. The dictionary is built on these states at intermediate layers.", 0],
    ["concept cluster: depth", "A group of dictionary features with a shared meaning. The paper calls the dictionary a \"neuron vocabulary\". The cluster is activated by the language query. \"depth\" is an example name.", 1],
    ["locate patches", "Find the vision tokens where the features of the selected cluster are active. These are the image regions that hold the evidence for this question.", 1],
    ["damped", "The suppression mechanism: dominant perceptual directions in the vision tokens are scaled down so that weaker cues relevant to the question are not drowned out.", 1],
    ["ACCURACY GAIN · QWEN2.5-VL-7B", "Points gained over the same VLM without the plug-in.", 2],
    ["CV-BENCH / DISTANCE / BLINK MV", "CV-Bench: a benchmark of basic visual tasks. Distance: its subtask on which object is closer. BLINK Multi-view: questions over several views of a scene.", 2]
  ],
  asks: [
    ["Is this SAE steering?", "Close to it. A sparse overcomplete basis over hidden states is what an SAE gives you, and writing selected features back is steering. The differences: the question picks the features for each input, and it is applied only on the patches where they fire."],
    ["How does the question select a cluster?", "The abstract only says the language query activates the relevant clusters. The film draws it at the \"closer\" token. Whether it is a similarity between text and cluster, or something learned, is not stated."],
    ["Why damp the strong directions?", "A few directions carry most of the norm of a vision token, usually the object identity. A small depth cue next to them has little effect on attention. Scaling the large ones down gives it more weight."]
  ],
  gaps: "whether the basis is an SAE, which layers, how clusters are formed and named, and how the query is matched to them."
},

"139119": {
  plain: "This is not about LLM internals. It is a benchmark for anomaly detection in time series: many metrics of a machine recorded over time, and a detector must flag when something is wrong. Existing benchmarks grade only the flag. This one, called SHAD, has real traces from cloud storage systems with rich annotations, so it can also grade which metrics were responsible and a written explanation. The explanation is written by an LLM.",
  beats: [
    "Each wavy line is one metric of a storage system over time, left to right. Seven are drawn; the real data has many more. The pink box is the window a detector flagged as an anomaly. That is all a normal detector returns: when, not what and not why.",
    "The three stages the benchmark grades. ① Detect: is the pink window in the right place? ② Explain: the two gold lines are the metrics that contributed most to the anomaly score. ③ Interpret: on the right, a frozen LLM is asked what happened and writes a sentence. The annotations are what make each of the three gradable.",
    "The big number is the size of the dataset: 144 annotated series, each with many dimensions. They cover three families of anomaly with different degrees of severity.",
    "Inside the frame: one dataset from one company. Outside: other domains, and the ranking of methods. The abstract does not say which detector or which LLM does best."
  ],
  parts: [
    ["METRICS OF A CLOUD STORAGE SYSTEM", "Monitoring signals recorded from distributed storage clusters run by the company Scality. One line is one dimension of a multivariate series.", 0],
    ["ANOMALY", "A time window marked as abnormal. In the dataset the true windows are annotated, so a detector's output can be scored.", 0],
    ["① DETECT", "Stage one: classic anomaly detection. A wide range of existing detectors is run and scored on finding the window.", 1],
    ["② EXPLAIN: which dimensions", "Stage two. \"Explainability\" here means: how much each dimension contributed to the anomaly score. My reading: this is compared with the dimensions marked in the annotations.", 1],
    ["③ INTERPRET · FROZEN LLM · TOY", "Stage three. An LLM with no finetuning must locate the anomaly and describe it in words. The question and the answer shown are invented.", 1],
    ["144", "Number of annotated multivariate series in SHAD (Scality High-dimensional Anomaly Detection benchmark).", 2]
  ],
  asks: [
    ["How is this interpretability of LLMs?", "It is not. The LLM is a tool that writes the interpretation, and the benchmark grades how good that text is. No model internals are studied."],
    ["What is the difference between explain and interpret here?", "The paper's own split. Explain is a ranking of input dimensions, like feature attribution. Interpret is a human-readable account of what the anomaly means, which needs domain context."],
    ["How does the LLM get the time series?", "The abstract does not say whether it reads numbers as text, a plot, or a summary. It only says frozen LLM baselines are tested on localizing and interpreting."]
  ],
  gaps: "how many dimensions per series, the three anomaly families, which detectors and LLMs, how text answers are graded, and all scores."
},

"148652": {
  plain: "This is a dataset-auditing tool, not LLM internals. You have two piles of images, for example where a classifier is right and where it fails, and you ask: what is in pile B more often than in pile A? Existing tools caption images and let an LLM propose and check differences, which costs many tokens. CCDiff does it with classical statistics: a pool of candidate words and canonical correlation analysis.",
  beats: [
    "Left: every dot is one image, placed by its embedding. Violet dots are set A, blue dots set B. They overlap a lot, so the difference is not visible at once. Right: the concept pool, a list of candidate words that could describe a difference. The five words are made up.",
    "Two arrows are drawn through the cloud. Along the grey one, \"shared\", both sets vary in the same way: this is what they have in common. Along the mint one, \"low correlation\", they do not, and the two sets move apart. The pool words are scored against that direction. \"snow\" lands on the B side and becomes the answer.",
    "Two numbers for the cost. The method is more than 2 times faster than LLM-based difference captioning, and it uses no LLM tokens for finding the differences. Quality is equal or better on the benchmarks.",
    "Inside the frame: three benchmarks, one of them chest X-rays. Outside: a difference that no word in the pool describes cannot be found, and the abstract gives no score for any single benchmark."
  ],
  parts: [
    ["IMAGE SET A / IMAGE SET B", "The two groups to compare. They can be two datasets, two time periods, or the correct and wrong cases of a model.", 0],
    ["IMAGE EMBEDDINGS", "One vector per image. The film assumes an encoder such as CLIP. The abstract does not say which features the analysis runs on.", 0],
    ["CONCEPT POOL · TOY EXAMPLE", "Candidate descriptions, taken from a domain vocabulary or from a small captioning model run on the images. It is then filtered into one pool for each set.", 0],
    ["shared", "A direction of high canonical correlation: structure that both sets have. Normal CCA looks for these.", 1],
    ["low correlation", "What inverse CCA keeps: directions where the two sets are least correlated. The paper reads these as the set differences.", 1],
    ["snow → more in B", "The output: a concept from the pool and the set where it is true more often. Ranked by the CCDiff score.", 1],
    [">2×", "Speedup over LLM-based set difference captioning.", 2]
  ],
  asks: [
    ["What is CCA, in one picture?", "You have two tables of measurements. CCA finds a direction in each so that the two projections correlate as much as possible. It is PCA for what two datasets share. This paper takes the other end: the least correlated directions."],
    ["How is this different from a mean-difference vector?", "The difference of the two set means gives one direction, and it is how you would build a steering vector. CCA gives several directions and uses the covariance. Whether that matters in practice the abstract does not show."],
    ["What is the CCDiff score?", "A ranking score for each candidate concept. It balances two things: how strongly the concept sits on the low-correlation directions, and how typical it is inside its own set."]
  ],
  gaps: "which features go into the CCA, how two sets of different images are paired for it, the formula of the score, and benchmark numbers."
},

"149976": {
  plain: "This is an image classifier that is interpretable by construction, not an LLM. BagNet looks at each small patch of the image alone and gives it a score for every class. The image score is the average over patches. So you know exactly how much each location contributed. The price: no patch sees the whole object, and accuracy is lower. FovBagNet gives each location a wider view without losing that property.",
  beats: [
    "The grid is the input image. The gold square is the area one local predictor of BagNet sees: 33 by 33 pixels in the real model. Everything outside is invisible to it. The pink number is BagNet's ImageNet accuracy, against 0.76 for a normal ResNet-50.",
    "Two more dashed squares appear around the same centre: a medium one and one that covers almost the whole image. On the right the three crops are stacked. The larger crops are coarser: wider view, less detail. One local predictor now gets this stack: sharp in the middle, blurry around it, as in the human eye.",
    "Left: a saliency map of the new model in mint. The evidence is still tied to locations and sits around the object. Right: ImageNet top-1 accuracy. FovBagNet in mint is close to ResNet-50.",
    "Inside the frame: ImageNet classification. Outside: other datasets, and tasks such as detection or segmentation."
  ],
  parts: [
    ["IMAGE", "The input picture, drawn as a coarse grid. One cell is not one pixel.", 0],
    ["one predictor sees one small patch", "BagNet is a ResNet whose receptive field is limited on purpose. The class score at each location depends only on a small patch around it.", 0],
    ["BAGNET-33 · IMAGENET TOP-1", "BagNet with 33-pixel patches. Top-1: share of images where the highest-scored class is the right one.", 0],
    ["same centre, three scales", "The foveated input. Small crop at full resolution, larger crops downsampled. The number of scales in the paper is not in the abstract; three is the drawing.", 1],
    ["STACK FOR ONE LOCAL PREDICTOR", "The multiscale patches for one location, given together to the predictor of that location.", 1],
    ["SALIENCY STAYS LOCAL", "The map of per-location class scores. Because the image score is a sum over locations, this map is the explanation itself, not an estimate after the fact.", 2],
    ["FOVBAGNET", "Foveated BagNet. The fovea is the small central spot of the retina with sharp vision; the rest of the retina sees coarsely.", 2]
  ],
  asks: [
    ["Why is BagNet called interpretable by design?", "The output is a plain sum of per-patch scores. No Grad-CAM or other approximation is needed to see what each location added. The film label says: one predictor, one patch."],
    ["If each predictor sees almost the whole image, is it still local?", "That is the open point. The coarse crops let far-away content change a location's score. The authors say the saliency maps stay spatially accurate. They also report a conceptual limit of BagNet saliency maps, without saying which."],
    ["How does this relate to attribution in LLMs?", "It is the same trade as direct logit attribution. When the output is a sum of parts, attribution is exact. As soon as parts read each other, the sum is still exact but each part no longer stands for one input location."]
  ],
  gaps: "how many scales and their sizes, how saliency is assigned across scales, and what the stated limitation of BagNet saliency is."
},

"151471": {
  plain: "The model is a multimodal LLM used for factory inspection: it gets a photo of a part and must say if it is defective and why. General MLLMs do not know what a normal part of each product type looks like. Reason-IAD adds two things. It retrieves a text description for the product category and puts it in the prompt. And it lets the model reason in a few continuous vectors, not words, before it answers.",
  beats: [
    "Left: a photo of a part, drawn as a grid of patches. It shows a ring, and the pink spot at the top right is a small break. Right: the MLLM is asked if the part is defective and answers \"No\". The defect is small and you need to know this product to see it.",
    "Top: the retrieved knowledge, a sentence on how a normal part of this category looks. The dashed line feeds it into the model input. Middle: five mint balls, the latent think tokens. They are positions in the sequence that hold vectors, not words, and they are updated step by step. The gold curve brings the most informative image patches into this chain. Then the answer is correct and names the place.",
    "Bottom right, a schematic curve: left to right are the latent steps, up is the entropy of the model's prediction. The reward used to update the think tokens is low entropy, so the curve falls. Low entropy means the probability sits on one answer.",
    "Inside the frame: the abstract says only \"multiple tasks\". Outside: how large the gains are, and whether anyone can read what happens in the latent steps."
  ],
  parts: [
    ["PART · TOY EXAMPLE", "An image of an industrial product, as in defect datasets of screws, cables or bottles. The ring and the break are invented.", 0],
    ["MLLM", "Multimodal large language model: an LLM with an image encoder. Pretrained on general data, not on factory images.", 0],
    ["RETRIEVED KNOWLEDGE · TOY EXAMPLE", "Text fetched from a knowledge base by product category and added to the prompt. Standard retrieval augmentation. The sentence is made up.", 1],
    ["LATENT THINK TOKENS", "Extra sequence positions whose embeddings are free vectors. They are optimised over several rounds. Like chain-of-thought, but in hidden space and not readable as text.", 1],
    ["inject key patches", "Dynamic visual injection: the image patches judged most informative are inserted into the latent sequence, so the reasoning attends to them.", 1],
    ["ENTROPY", "Spread of the model's output distribution. The reward prefers low entropy: a confident prediction that does not change between steps.", 2]
  ],
  asks: [
    ["How is this interpretability?", "Only in the weak sense: the model outputs a reason with its verdict. The think tokens are vectors and the abstract shows no method to read them. The film puts that under untested."],
    ["Is confident the same as correct?", "No. Low entropy rewards any sharp answer, also a wrong one. The retrieved description and the injected patches are what should point the sharp answer to the right side. The abstract gives no analysis of this."],
    ["How does this relate to steering?", "The think tokens are vectors added to the context and tuned for one objective, close to soft prompts. I read \"optimizable\" as: updated for each input at inference. The abstract does not state when they are optimised."]
  ],
  gaps: "the base MLLM, benchmarks and numbers, when and how the think tokens are optimised, and how the key patches are chosen."
},

"152150": {
  plain: "You have a concept vector, from a probe or an SAE, and you ask: is this concept in the input? The usual answer is to project every token on the vector and take the mean or the max. That is noisy. This paper says: look only at the few tokens with extreme activation. It proves that attention heads aligned with the concept stretch differences between tokens, so the concept evidence collects in a small high tail. It works for images and text.",
  beats: [
    "Left: one image that has the concept, as a grid of patch tokens. Brightness is the activation of the concept vector on each token: bright cells are scattered everywhere. Right: a histogram. Left to right is concept activation, up is the number of tokens. Violet: tokens from inputs without the concept. Pink: tokens from inputs with it. The two hills overlap almost fully.",
    "The pink curve is replaced by the mint one, what is found in large models: most in-concept tokens still sit in the hill, but a second small bump appears far to the right. The gold arrow says where it comes from: attention heads aligned with the concept multiply the gaps between tokens, and the largest values grow fastest. The dashed line marks the start of the tail.",
    "Left: the same image, now keeping only the tail tokens. They sit together on the object. Right: detection works best with only the top 5–10% of in-concept activations, and F1 is up to 14% better than with the standard ways of pooling over tokens.",
    "Inside the frame: images and text, several models, layers and ways to get concept vectors. Outside: heads that are not aligned with the concept, which the proof does not cover, and steering with these tokens."
  ],
  parts: [
    ["CONCEPT ACTIVATION PER TOKEN", "The dot product of each token's hidden state with the concept vector. One number per token, shown as brightness.", 0],
    ["ONE IMAGE WITH THE CONCEPT", "A concept-positive sample. For an image the tokens are patches. For text they would be word tokens.", 0],
    ["without concept / with concept", "Two histograms of token activations: tokens from samples that lack the concept, and tokens from samples that contain it. Curves are schematic.", 0],
    ["heads amplify", "The proven mechanism. A head whose attention follows the concept direction makes a high token higher by a factor, not by a constant. Repeated over layers this gives a long tail.", 1],
    ["TAIL", "The threshold above which almost only in-concept tokens are found. Tokens above it are the SuperActivators, the name the paper gives them.", 1],
    ["SUPERACTIVATORS ONLY", "The image with all tokens below the tail removed. What is left marks where the concept is.", 2],
    ["5–10%", "Share of in-concept token activations that gives peak detection in the tests.", 2]
  ],
  asks: [
    ["Is this not the same as max pooling?", "Max pooling takes one token and one outlier can fool it. Mean pooling takes all and the overlap drowns the signal. Here you take a small top share of tokens. The paper's point is why this share is the reliable part."],
    ["Why would attention multiply a gap?", "Softmax attention weights are exponential in the score. A token that is a little more concept-like gets more than a little more weight, and what it writes points along the concept again. So the rich get richer. This is my short version of the claim."],
    ["What can I do with this in my own work?", "When you use a probe or SAE latent as a detector over a prompt, compare mean, max and a top-5% rule. And when you look for where a concept lives in the prompt, look at the tail tokens first."]
  ],
  gaps: "which models and layers, how concept vectors were extracted, the exact detection rule, and the assumptions of the proof."
},

"153732": {
  plain: "The model is a large vision-language model (LVLM): an LLM that reads image patches as tokens. You want concept vectors in its hidden space, for example a direction for \"dog\", to check if an answer is based on the image or on language priors. A mean over all patches of dog images mixes dog with grass and sky. This method, TGCL, first estimates which patches show the concept and then learns a direction that separates them from background patches.",
  beats: [
    "Left: one image as a grid of patches. The only supervision is on top: the image contains a dog. Nobody marked where. Right: each dot is the activation of one patch inside the LVLM. Dog patches and background patches form one mixed cloud. The gold question is the problem to solve.",
    "On the grid, gold marks the patches that probably show the concept. They are found by \"concept-guided probing\": the text concept is used to score patches. The matching dots in the cloud turn mint. Then a contrastive loss pulls the mint dots together and pushes them away from the violet background dots. The mint arrow from background to concept is the concept vector.",
    "Bars: best-case changes against earlier methods. Sparsity up 4%, instability down 11%, overlap between concepts down 17%, attribution faithfulness up 20%. All four go in the good direction.",
    "Inside the frame: four image datasets and three LVLMs. Outside: typical gains, since every number is an \"up to\", and inputs such as video or documents."
  ],
  parts: [
    ["IMAGE-LEVEL LABEL ONLY: \"dog\"", "Weak supervision: the training signal says a concept is in the image, not in which patches. The concept-to-image mapping is built from data.", 0],
    ["PATCH ACTIVATIONS IN THE LVLM", "Hidden states of the image-patch tokens inside the model. One dot is one patch. The abstract does not say which layer.", 0],
    ["LIKELY CONCEPT PATCHES", "Patches scored high for the concept by concept-guided probing. These are pseudo-labels, an estimate and not ground truth.", 1],
    ["concept vector", "One direction in the LVLM's hidden space for one concept. Learned so that concept patches project high on it and background patches low.", 1],
    ["UP TO, VS PRIOR METHODS", "Best-case relative change against the strongest baseline, over the datasets and models tested.", 2],
    ["SPARSITY / INSTAB. / OVERLAP / FAITHFUL", "Usual meanings. Sparsity: few patches active. Instability: change of a vector between runs. Overlap: similarity between concepts. Faithful: removing the concept changes the output.", 2]
  ],
  asks: [
    ["How is this different from a difference-of-means direction?", "Difference of means contrasts whole images with and without a dog, so anything that comes with dogs goes into the vector. Here the contrast is inside the image: dog patches against the other patches of the same pictures."],
    ["How is this different from an SAE feature?", "An SAE finds its features alone and you name them later. Here you start from a named concept and get one vector for it. It is supervised, but only with image-level labels."],
    ["What do I do with the vectors?", "Attribute an LVLM answer to concepts: which concepts were active on which patches when the model said \"dog\". The title says this is the aim. The abstract does not describe the attribution step."]
  ],
  gaps: "which three LVLMs, which layer, how the probing scores patches, the contrastive loss, and how each of the four metrics is defined."
},

"154504": {
  plain: "The question is membership inference at dataset level: given a trained model, was dataset A part of its training data? Normal attacks look at outputs: loss or confidence on A's examples. This paper looks inside the model. The idea: every dataset has its own spurious correlations, cues that go with a label by accident, and a model trained on it absorbs them. So the pattern of correlations a model has learned is a fingerprint of its training sets.",
  beats: [
    "Left: a trained model, drawn as a small stack of layers. The models in the paper are text classifiers. Right: three candidate datasets, each with an empty grid and a question mark. The model was trained on a mixture. Which of the three were in it?",
    "The big grid in the middle is the model's semantic correlation descriptor (SCD), computed from the inside of the model. Bright cells are semantic cues that the model has tied to labels. On the right each candidate dataset gets its own small descriptor, computed for that dataset standing alone. Now you can compare patterns.",
    "Lines go from the model's descriptor to the three dataset descriptors. The pattern of dataset A is found again inside the model's pattern: thick mint line, \"in the mix\". B and C do not match: thin pink dashed lines. The number is the largest gain in ROC-AUC over four baseline attacks.",
    "Inside the frame: text classifiers for three kinds of task. Outside: datasets that look alike in meaning, where the fingerprint is weak, and generative models."
  ],
  parts: [
    ["TRAINED MODEL", "The model under test, with full access to weights and activations (white-box). Trained on a mixture of several datasets.", 0],
    ["DATASET A ?", "A candidate dataset. The task is a yes or no for each candidate: was it in the training mixture?", 0],
    ["MODEL'S CORRELATION DESCRIPTOR", "The SCD of the model: a summary of which semantic cues it links to which labels. The grid is a placeholder, the abstract gives no formula.", 1],
    ["which semantic cues co-occur with labels", "A spurious correlation: a cue that predicts the label inside one dataset but is not the reason for it. For example a certain word that occurs mostly with one class.", 1],
    ["EACH DATASET'S OWN DESCRIPTOR", "The standalone SCD of one candidate dataset. The abstract does not say how it is obtained; a model trained on that dataset alone is one reading.", 1],
    ["DATASET A IN THE MIX", "The membership score compares the model's SCD with the dataset's SCD. A high match means the dataset was used.", 2],
    [">60%", "Largest relative ROC-AUC gain over the baselines, reached when the dataset groups differ clearly in meaning. RMIA, Attack-P and LiRA are black-box attacks; SIF is white-box.", 2]
  ],
  asks: [
    ["Why look at correlations and not at the loss?", "The loss on A is also low when the model saw a similar dataset. A spurious cue is an accident of how A was collected. Two datasets for the same task rarely share the same accidents, so the cue is more specific."],
    ["How is this interpretability?", "The descriptor is a readout of what the model has learned to rely on, in terms of semantic cues. That is an interpretability object. The paper uses it for auditing data, not for explaining one prediction."],
    ["What is the leave-one-dataset-out diagnostic?", "A sanity check. Train one model with A in the mixture and one without, and see if the SCD changes in the way A's own SCD predicts. It did, with perfect separation. The practical score needs no such second model."]
  ],
  gaps: "the formula of the SCD, which layer or weights it reads, how \"semantic cues\" are defined, the model types, and absolute AUC values."
}

});

RUSH.context({

"155184": {
  plain: "This is about video models, not LLMs. A model that classifies an action, such as \"handing over a cup\", uses motion. A heat map can show where motion mattered, but in that region a person moves and an object moves, and the map cannot tell which one counted. TraCE makes paths of motion into concepts. It tracks points through the frames, groups similar paths, and explains a prediction with three typed concepts: trajectory, object and scene.",
  beats: [
    "The frame is a video clip with two moving things, the white balls. The pink box is what a region-based explainer returns: a marked area with the message \"motion matters here\". Both movers are inside the box. So the explanation does not say whose motion supports the prediction.",
    "The same clip, now with the paths drawn. Mint arcs: a group of trajectories from a person's motion. Blue lines: a group from an object's motion. Each group is one motion concept. The arrow sends them to the TRAJECTORY card. Below it are the cards for OBJECT and SCENE concepts, which hold the static context. All three connect to the predicted ACTION.",
    "Two numbers: how much accuracy the concept-based model loses against black-box models. About 1 point on action recognition and almost nothing on video question answering, as averages.",
    "Inside the frame: six video benchmarks. Outside: the gap on each single benchmark, and how large the effects in the user studies were. The abstract gives only averages."
  ],
  parts: [
    ["VIDEO · TOY EXAMPLE", "One clip, shown as a single frame with two moving things. Invented for the picture.", 0],
    ["motion matters here", "The output of a region-centric video explainer, for example a saliency map over space and time. The paper calls it source-ambiguous: where, but not who.", 0],
    ["a person's motion / an object's motion", "Two clusters of trajectories. A trajectory is the path of one tracked point over the frames, built from optical flow (the pixel motion between frames).", 1],
    ["TRAJECTORY", "The motion concept type. Found by clustering the trajectories, so a concept can come from a person, an object or an interaction between them.", 1],
    ["OBJECT / SCENE", "Two more concept types for what does not move: which things are present and where the clip takes place.", 1],
    ["ACTION", "The model output. The explanation says which typed concepts supported it. The same interface is used for video question answering.", 1],
    ["−0.9", "Average gap in points to non-interpretable baselines on action recognition. For video QA the gap is −0.1.", 2]
  ],
  asks: [
    ["Why were earlier motion concepts not enough?", "Earlier concept-based video explainers took their motion vocabulary from pose sequences of a single person. An object that is thrown, or two people who interact, has no entry there. Trajectories are not tied to a body."],
    ["Is the model itself a concept bottleneck?", "The small gap to \"non-interpretable baselines\" suggests the prediction is made from the concepts. The abstract does not say this directly, and the film draws it that way. Treat the three lines into ACTION as my reading."],
    ["How is this related to SAE features?", "Loosely. Both give a vocabulary to explain a prediction. Here the vocabulary is built from the input signal by clustering paths, not from the activations of the model."]
  ],
  gaps: "the tracker and clustering method, how object and scene concepts are obtained, the backbone models, and how concepts are turned into a prediction."
},

"156666": {
  plain: "This is about data, not about model internals. You train on dataset A and deploy on dataset B, and performance drops. A shift detector gives you a number that says the two distributions differ. This paper collects interpretable methods that say what differs: which features, which kinds of examples. It shows them in case studies on tables, text, images and time series.",
  beats: [
    "Two grids, one for each dataset. A row is one example, a column is one feature, brightness is the value. On top is the output of a normal shift detector: \"shift detected\" and a score. You cannot see from that which of the columns is responsible.",
    "The framework points at the cause. Column four lights up in both grids: violet in A, gold and much brighter in B. The arrow says this feature has moved between the datasets. This is the shape of answer the paper asks for: a named feature, not a distance.",
    "On the right are the four types of data for which the paper has a case study: tabular, text, images and time series. The abstract says these cover low and high dimensions. The grids on the left stay as the toy case.",
    "Inside the frame: case studies. Outside: a comparison with other methods that explain shifts, and a test with users. The abstract has no numbers at all."
  ],
  parts: [
    ["DATASET A / DATASET B", "Two datasets from the same domain that should follow the same distribution, for example training data and data seen after deployment.", 0],
    ["rows = examples · columns = features", "How to read the grids. A tabular toy example; for images or text the \"features\" would first have to be extracted.", 0],
    ["SHIFT DETECTED / score only", "What existing detection methods return: a test statistic or a distance between the two distributions. It says that they differ, not how.", 0],
    ["DATASET B · this feature moved", "The explanation: the feature whose distribution changed. In the toy picture it is one column. Real shifts can involve combinations of features.", 1],
    ["MODALITIES WITH A CASE STUDY", "The data types on which the authors demonstrate the methods, in low and in high dimensions.", 2],
    ["TABULAR / TEXT / IMAGES / TIME SERIES", "The four modalities named in the abstract.", 2]
  ],
  asks: [
    ["Which methods are in the framework?", "The abstract does not list one. It says \"a versatile framework of interpretable methods for comparing datasets\". The film shows the simplest possible case, one shifted column, to give the idea."],
    ["How is this interpretability of LLMs?", "It is not. Nothing inside a model is opened. It is interpretability of a difference between two datasets. For you it is useful as a check before you blame a model for a drop."],
    ["How would this work for images or text?", "A raw pixel or token is not a meaningful feature. You need concepts first, for example from captions or an embedding. How the paper does this step is not in the abstract."]
  ],
  gaps: "the actual methods, the datasets of the case studies, how high-dimensional data is handled, and any quantitative result."
},

"139350": {
  plain: "Training data attribution (TDA) asks: which training examples made the model give this output? Influence functions, TracIn and TRAK are known methods. They often disagree, and each paper evaluates its method in its own way. quanda is a Python library that wraps the methods behind one interface and runs the same evaluation metrics and benchmarks on all of them. The paper is a tool, with one comparison study.",
  beats: [
    "One test prediction, three TDA methods. Each row is one method, each of the eight cells is one training sample; a bright cell means \"this sample was influential\". The three rows light up different cells. Which row is right? You cannot see it, and each method's own paper says it is the best.",
    "The gold bar is quanda. All three methods plug into the same interface, and the same metrics are computed for each. Below it are the ready-made benchmarks: image classification, text classification and language modelling.",
    "The plot on the right is a schematic of the finding. Left to right: how well a method agrees with ground truth. Up: how useful it is for a downstream task. The three methods lie on a falling line. Good on one axis means worse on the other, so there is no single winner.",
    "Inside the frame: the three benchmark areas. Outside: a recommendation of which method to use when, and attribution at the scale of large LLMs."
  ],
  parts: [
    ["WHICH TRAINING SAMPLES CAUSED THIS PREDICTION?", "The question of training data attribution. The answer is one influence score for each training sample, for one test input.", 0],
    ["method A / method B / method C", "Three TDA methods. The names are placeholders; the abstract does not list the methods compared.", 0],
    ["8 TRAINING SAMPLES · TOY EXAMPLE", "A real training set has thousands to millions of samples. Eight are drawn.", 0],
    ["ONE INTERFACE · SAME METRICS", "The toolkit. Any TDA implementation is wrapped so that it can be called in the same way and scored with the same code.", 1],
    ["BENCHMARKS: image · text · language modelling", "Prepared setups: model, data and metric together, so that a new method can be tested without building the pipeline.", 1],
    ["GROUND-TRUTH FAITHFULNESS", "Does the score predict what really happens when samples are removed and the model is retrained? That retraining is the usual ground truth in this field.", 2],
    ["DOWNSTREAM TASK SCORE", "Is the method useful in practice? A typical task in the field is finding mislabelled training samples. The abstract does not list the tasks.", 2]
  ],
  asks: [
    ["How does TDA relate to the interpretability I do?", "You explain an output by internal features and circuits. TDA explains it by training data. Both are attribution, to a different source. They can be combined: ask which data created a feature."],
    ["Why can a method be faithful but not useful?", "Faithful means it predicts small changes of the output under retraining. Useful means the top-ranked samples are the ones a person needs, such as a wrong label. These are different targets, and the study finds a trade-off between them."],
    ["Can I run it on an LLM?", "The benchmarks include language modelling, so on a language model in some size. The film marks LLM scale as untested. Influence methods need gradients for every training sample, which is the cost problem."]
  ],
  gaps: "which TDA methods and metrics are included, the model sizes, and the results of the comparison."
},

"139418": {
  plain: "The models are vision-language models (VLMs), and the paper is about how to grade attribution methods for them. The usual grade: remove the image patches an explainer marked as important and see if the answer changes. But often a VLM can answer from the question alone. Then removing patches changes nothing and a correct explainer gets a bad grade. The paper builds a grade that counts only what image and text contribute together.",
  beats: [
    "Top: the image, as a grid of patches. Below: the question tokens \"what color is the banana\". The VLM answers \"yellow\". Then the image is crossed out and the answer stays \"yellow\". The model did not need the picture: bananas are yellow in the training text. This is a language prior.",
    "Right: four boxes. Each is the model's score for its answer when it gets only part of the input: nothing, only the text, only the image, or both. The gold formula combines them. Take the score with both, subtract what each modality gives alone, add back the empty baseline. What is left is the synergy: the part that needs image and text at the same time.",
    "Left: the pink map is what an explainer made for VLMs produces. It lights up the salient object, whether or not the answer needed it. Right: the fast metric agrees with the exact Shapley interaction at a correlation of 0.92 and is 24 times faster to compute.",
    "Inside the frame: eight explainers, three VLMs, three datasets. Outside: free-form generation, and interactions inside one modality."
  ],
  parts: [
    ["IMAGE · TOY EXAMPLE", "The visual input of the VLM as patches. The banana question is an invented example of a question with a strong prior.", 0],
    ["VLM: \"yellow\"", "The model's answer. v(...) below is the score the model gives to this answer.", 0],
    ["image hidden: / same answer", "Cross-modal redundancy: one modality alone is enough. Perturbing the other modality then has no effect on the output.", 0],
    ["ANSWER SCORE WITH PARTS OF THE INPUT", "The value function of a two-player game. The players are the image and the text. Four possible coalitions give four scores.", 1],
    ["v(∅)", "The score for the answer when both image and text are masked: the baseline.", 1],
    ["synergy = v(both) − v(image) − v(text) + v(∅)", "The Harsanyi dividend of the pair, the same as the Shapley interaction index for two players. Zero if the modalities only add up.", 1],
    ["VLM EXPLAINER: SALIENCE", "An attribution map from a method designed for VLMs. The finding: these follow what stands out in the image more than what the joint reasoning used.", 2],
    ["ρ = 0.92", "Correlation between the paper's metric, Synergistic Faithfulness (Fsyn), and the exact interaction value.", 2]
  ],
  asks: [
    ["How do you get from the formula to a grade for an explainer?", "The formula above is for the whole image and whole text. For an explainer you mask the tokens it ranks high and measure how much synergy is lost. The abstract does not give this step in detail, so this is my reading."],
    ["Why did attention-based methods win?", "The abstract only reports it: adapted attention-based methods capture more cross-modal synergy than explainers proposed for VLMs. A guess: attention from text tokens to image tokens is by construction a cross-modal quantity."],
    ["Is this like activation patching?", "It is the input-level version of the same logic. Patching asks what changes when one component is replaced. Here whole modalities are replaced by a mask, and the interaction term is what a path-patching person would call the joint effect."]
  ],
  gaps: "which explainers, VLMs and datasets, how masking is done, how Fsyn approximates the exact value, and the per-method scores."
},

"139994": {
  plain: "This is a law and policy paper, with no model and no experiment. The question: when a medical AI system gives advice and the patient is harmed, who pays, the doctor and hospital or the manufacturer? The authors compare two extreme systems. An \"Oracle\" gives an answer without reasons. An \"AI Colleague\" gives the answer with reasons. They argue that liability can only be divided in a sensible way if the system explains itself.",
  beats: [
    "Top: an AI system that outputs a diagnosis and nothing else. This is the Oracle. In the middle: the patient was harmed. Bottom: a line between the two parties who could be liable, the AI maker on the left and the doctor or hospital on the right. The gold ball swings between them. With no reasons given, nobody can say who made the error.",
    "The label changes to AI Colleague. The same system now adds a reason to its diagnosis. The mint line says what this changes: the doctor can check the reasoning, and can be expected to. The ball still swings; this beat sets up the comparison.",
    "The ball stops and turns mint. Its exact place is not the point. The point is that a legal rule can now place it: if the stated reasoning was wrong, look at the maker; if the reasoning was visibly wrong and the doctor followed it, look at the doctor. This example of a rule is mine, not from the abstract.",
    "Inside the frame: an argument about two extreme cases. Outside: real court cases, and evidence on defensive medicine."
  ],
  parts: [
    ["AI SYSTEM · TOY EXAMPLE", "A clinical decision-support system. The diagnosis and the reasons shown are placeholders.", 0],
    ["ORACLE: answer, no reasons", "The first extreme case in the paper: a system without explainability. The doctor can only accept or reject its output.", 0],
    ["bad outcome for the patient", "The event that starts the liability question. Liability means the legal duty to answer for the harm, usually with money.", 0],
    ["AI MAKER / DOCTOR · HOSPITAL", "The two sides between which liability has to be divided: the manufacturer of the system, and the medical practitioner or facility.", 0],
    ["LIABILITY ?", "The moving ball is the open question of who is responsible.", 0],
    ["AI COLLEAGUE: answer + reasons", "The second extreme: a system that explains its output at a level a human can follow.", 1],
    ["LIABILITY: ASSIGNABLE BY A RULE", "The authors' claim: explainability makes it possible to set up a responsibility framework that guides how all parties behave.", 2],
    ["DEPENDS ON: level of automation · explainability", "The two properties of the system that the paper says shape the liability decision.", 2]
  ],
  asks: [
    ["What is defensive medicine?", "Care that is chosen to avoid a lawsuit, not because it is best for the patient: extra tests, or refusing risky cases. The authors say clear liability rules, made possible by explainability, reduce this."],
    ["What does \"explainability\" mean in this paper?", "The legal sense: the system can explain its outcome so that a human understands it at an acceptable level. Nothing mechanistic. A rationale in text would count, whether or not it is faithful to the computation."],
    ["Why should an interpretability researcher care?", "It is the demand side of your field. If the law starts to rely on explanations, the gap between a plausible rationale and a faithful one becomes a legal problem. The paper itself does not discuss faithfulness."]
  ],
  gaps: "which liability rules and which jurisdiction, and whether the explanation has to be faithful or only understandable."
},

"139995": {
  plain: "A position paper about LLMs, with few experiments. When you fine-tune a model, scale it, or apply RLHF, some behaviour changes. Today you would explain the old model, explain the new model, and compare the two explanations. The authors say this is the wrong object. The thing to explain is the change itself: how the intervention turned model A into model B. They name this Comparative XAI, or XAIDelta, and list what such an explanation must fulfil.",
  beats: [
    "Two stacks of layers: the reference model on the left, the updated model on the right. The gold ball between them is the intervention, here a fine-tune. The same prompt goes into both. The left one gives answer A, the right one answer B. That difference is a behavioural shift.",
    "For a moment one layer lights up in each model: \"explanation 1\" and \"explanation 2\", made separately, with the pink question whether you can just compare two static pictures. Then the thick mint arrow from answer A to answer B appears, with \"explain this\". The paper wants the arrow explained, not the two ends.",
    "Right: a transition report, a document for one shift from A to B. Under it are the four requirements the paper sets for XAIDelta explainers and their explanations: comparability, validity, actionability, monitoring.",
    "Inside the frame: a proposal with illustrative experiments. Outside: a method that meets all four requirements, and use in a real audit."
  ],
  parts: [
    ["REFERENCE MODEL / UPDATED MODEL", "Two checkpoints of one LLM, before and after an intervention. Stacks of layers over three tokens, as a symbol.", 0],
    ["fine-tune", "The intervention. The abstract also lists scaling, reinforcement learning with human feedback and in-context learning.", 0],
    ["answer A / answer B", "The behaviour on the same input before and after. A behavioural shift is a systematic change of this kind.", 0],
    ["explanation 1 / explanation 2", "Two explanations made on each model alone, for example two attribution maps or two SAE feature lists. They flash briefly in beat two.", 1],
    ["explain this", "The transition is the object of explanation: which internal change, caused by the intervention, produces the new behaviour.", 1],
    ["TRANSITION REPORT", "The output format the paper proposes: findings about one shift, written so that they can be used for governance and incident documentation.", 2],
    ["comparability / validity / actionability / monitoring", "The four named desiderata. The abstract gives only the names, not the definitions.", 2]
  ],
  asks: [
    ["Is this not model diffing?", "It is the same target. Crosscoders, diffing of SAE latents between base and fine-tuned model, and weight-difference analysis all explain a change. The abstract does not mention them. The paper adds a list of requirements and the link to regulation, not a method."],
    ["Why is comparing two explanations not enough?", "Two explanations made separately have no shared coordinates. If the feature lists differ, you do not know if the model changed or the explainer gave a different basis. And a difference in pictures is not a causal account of the shift."],
    ["Why do they talk about law?", "The EU AI Act, US state laws and Chinese rules ask for documentation when a system is substantially modified. The authors argue that you cannot write that documentation if you cannot explain the change."]
  ],
  gaps: "the definitions of the four desiderata, what the illustrative experiments were, and which models they used."
},

"140002": {
  plain: "A position paper about your own toolbox. In 2009 a group put a dead salmon in an MRI scanner and the standard analysis found \"active\" brain voxels, because thousands of tests were run with no correction. The authors say interpretability has the same problem. Attribution, probes, SAEs and causal analyses give convincing results on networks with random weights. Their proposal: treat every explanation as a statistical estimate and test it against a null.",
  beats: [
    "The circle is the bore of an MRI scanner, seen from the front. Inside it lies a salmon, and the salmon is dead. The pink spot is what the analysis software reported: a region whose signal followed the task. Nothing was there. With enough voxels tested, some pass the threshold by chance.",
    "Right: a network with random weights, never trained. The usual tools are run on it anyway. Pink dots appear, labelled \"feature\", and a pink arc between two columns, labelled \"circuit\". They look like results from a real paper. The salmon and the random network are the same case: a method that returns structure where none was learned.",
    "The plot is the remedy. Run your method on many random networks and record its score each time: that gives the violet hill, the null distribution. The dashed line is the score on your real model. Here it falls in the middle of the hill. So the finding is what you would get from nothing.",
    "Inside the frame: an argument and examples from the literature. Outside: a ready test for circuits, and the question of which interpretability claims can be pinned down at all."
  ],
  parts: [
    ["DEAD SALMON IN AN MRI SCANNER", "The 2009 neuroscience study that the title refers to. It showed that uncorrected multiple comparisons in fMRI give false positives.", 0],
    ["\"brain activity\"", "Voxels that passed the significance threshold. The quotation marks say: reported by the method, not real.", 0],
    ["RANDOMLY INITIALIZED NETWORK", "A model with untrained weights. It has learned nothing, so anything a method \"finds\" in it comes from the method, the data or the architecture.", 1],
    ["\"feature\"", "For example an SAE latent on the random network that looks interpretable, or a probe that reaches high accuracy.", 1],
    ["\"circuit\"", "For example a path found by patching that looks like a mechanism. The abstract says even causal analyses are affected.", 1],
    ["EXPLANATION SCORE", "Any number you report for a finding: probe accuracy, autointerp score, faithfulness of a circuit. The x-axis of the plot.", 2],
    ["RANDOM NETWORKS", "The curve counts how often random networks reach each score. It is the null distribution. The shape is schematic.", 2],
    ["YOUR FINDING", "The score on the trained model. It is evidence only if it lies far outside the null.", 2]
  ],
  asks: [
    ["Is the random network the only null they want?", "No. The abstract asks for tests against \"explicit and meaningful alternative computational hypotheses\". A random network is the simplest one and the one the film draws. Another would be a model trained on shuffled labels."],
    ["What is \"identifiability\" here?", "A question is identifiable if enough data would give one answer. If two different circuits explain the same behaviour equally well, the query \"the circuit for X\" has no unique answer, and more data will not help. The authors see this as a root of false discoveries."],
    ["What should I change in my own work?", "For each result report a baseline from random or control models and an interval over seeds and data samples. It is the same lesson as the SAE paper with random dictionaries in this collection."]
  ],
  gaps: "which concrete tests the authors propose, and which interpretability queries they find non-identifiable."
},

"140011": {
  plain: "A position paper about mechanistic interpretability as a field, with no experiments. When a paper says \"we found the mechanism for X\", it uses words such as mechanism, feature, representation and explanation without defining them, and it makes assumptions about what counts as evidence. The authors, arguing from philosophy of science, say these hidden parts should be examined, and that philosophers should be regular partners in MI research.",
  beats: [
    "A graph of nodes and edges: a circuit as an MI paper would draw it. Four nodes and the edges between them glow in mint and carry the label \"the mechanism\". The other nodes are dim. The picture looks final. The quotation marks ask: in which sense is this the mechanism, and by which standard?",
    "Three gold arrows point from the right at the circuit. They name what a philosopher would examine in the claim: the assumptions behind it, the concepts it uses, and the explanatory strategy it follows. The grey line on top says these are implicit in the research. They are used, not stated.",
    "The number 3: the paper takes three open problems from the MI literature and works through each to show what philosophical analysis adds.",
    "Inside the frame: conceptual analysis. Outside: an empirical test of any proposal, and the ethical questions, which the abstract mentions but does not detail."
  ],
  parts: [
    ["A CIRCUIT REPORTED IN A MODEL", "A subgraph of model components that a paper presents as the implementation of a behaviour. Drawn as a generic graph.", 0],
    ["\"the mechanism\"", "The claim under examination. Does it mean the only causal path, a sufficient one, or a useful summary? Papers seldom say which.", 0],
    ["IMPLICIT IN THE RESEARCH", "The abstract's phrase: MI should examine not only models but what is implicit in its own practice.", 1],
    ["ASSUMPTIONS", "What is taken for granted. My example: that the model computes with linear features, or that an ablation shows what a component does in normal operation.", 1],
    ["CONCEPTS", "The terms of the field. My example: what makes a direction a \"representation\" of something.", 1],
    ["EXPLANATORY STRATEGIES", "The form of an explanation. My example: decomposing into parts and their interactions, as in biology, and when that form fits a neural network.", 1],
    ["3", "The number of open MI problems used as worked examples. The abstract does not name them.", 2]
  ],
  asks: [
    ["What could philosophy change in a circuit paper?", "It asks for the standard of the claim. Philosophy of science has worked-out accounts of mechanistic explanation and of causal intervention. Checking a circuit claim against them shows which alternative circuits your evidence does not exclude."],
    ["Is there a result I can use?", "Not from the abstract. It argues for a partnership and shows three examples. The practical use is a habit: for each claim, write down the assumption it needs and what would count against it."],
    ["How does this relate to the dead salmon paper?", "Both say MI claims are less secure than they look. That paper answers with statistics: nulls and uncertainty. This one answers with conceptual analysis: say what the claim means first. They fit together."]
  ],
  gaps: "the three open problems, the philosophical frameworks used, and the concrete path to collaboration it outlines."
}

});

RUSH.context({

"140037": {
  plain: "A position paper about how explanations of a model are organised, with nothing built. Today a developer, an auditor and a user each ask a question about the same black-box model, and each gets a separate output from a separate XAI method. Nothing connects these outputs or keeps them over time. The authors propose one maintained collection of tested claims about the model, built like a scientific theory, from which every question is answered.",
  beats: [
    "Three people with three questions about one model: a developer, an auditor, a user. Under each is what they get today: a heat map, a bar chart of feature importances, a few lines of text. Each comes from a different method, was made once, and is not linked to the others. If two of them contradict each other, nobody notices.",
    "The three cards fade. At the bottom a mint stack grows: one store of explanatory claims about the model, kept up to date over its whole lifecycle. The gold curves are query interfaces. Each stakeholder now asks the same store and gets an answer in the form that fits them. The source is shared, only the view differs.",
    "Three labels attach to the store. They are the requirements it must meet, taken from Constructive Empiricism, a position in the philosophy of science: empirical adequacy, acceptance as commitment, pragmatic virtues.",
    "Inside the frame: a conceptual proposal. Outside: a working implementation and use in a real audit. The paper invites others to build and criticise it."
  ],
  parts: [
    ["DEVELOPER ? / AUDITOR ? / USER ?", "Three stakeholders in the lifecycle of a model. Each has another question: why did it fail, is it compliant, why this decision for me.", 0],
    ["ISOLATED METHOD OUTPUTS · TOY EXAMPLE", "Results of single XAI methods, such as a saliency map or a SHAP plot, each made for one question and then left alone.", 0],
    ["ONE MAINTAINED STORE OF EXPLANATORY CLAIMS", "The proposed artefact. The paper's short name is SToBB; the abstract does not spell it out. It travels with a fixed black-box model and can be audited.", 1],
    ["query interfaces", "Ways to get an explanation for a concrete need out of the shared store, in place of running a new method each time.", 1],
    ["EMPIRICAL ADEQUACY", "The claims must agree with what can be observed: the model's real input and output behaviour. They do not have to be \"true\" about the inside.", 2],
    ["ACCEPTANCE AS COMMITMENT", "To accept the theory means to commit to work with it and to defend or revise it when new evidence comes. It is not a statement of belief.", 2],
    ["PRAGMATIC VIRTUES", "Qualities beyond being correct: simple, useful, answers the questions people have. They decide between theories that fit the data equally well.", 2]
  ],
  asks: [
    ["What is Constructive Empiricism in one sentence?", "Bas van Fraassen's view that a good scientific theory only has to be right about what can be observed, and need not be literally true about hidden things. For a black box this fits well: you can test behaviour, and claims about the inside stay tools."],
    ["How does this relate to mechanistic interpretability?", "MI often aims at the stronger claim: this is what the model really computes. This paper asks for less, a theory that predicts behaviour and survives tests. A circuit with causal evidence could be one entry in such a store."],
    ["What would a first version look like?", "A versioned file of claims about one model, each with the test that supports it and the date. Then answer three different questions from this file only. That is the experiment the film suggests; the paper gives none."]
  ],
  gaps: "what SToBB stands for, the format of a claim, what the interfaces are, and how the store is updated when the evidence changes."
},

"149735": {
  plain: "This is causal discovery, not LLM internals. The task: learn from data which variable causes which. From observations alone you often cannot find the direction of an arrow, because X causing Y and Y causing X can produce the same statistics. People give another type of evidence: explanations such as \"Y happened because of X\". This paper builds the mathematics to use such statements as a learning signal next to the data, and to refuse them when they are wrong.",
  beats: [
    "Three variables X, Y, Z as nodes of a causal graph. The data show that X and Y are connected and that Y and Z are connected: the thin lines. The gold box is the open question. The line between X and Y has no arrowhead, because both directions fit the observations equally well.",
    "Top right: an expert gives an explanation, \"Y happened because of X\". The framework, xWhyL, turns this sentence into a constraint for the learner. A gold ball carries it to the edge, and the edge becomes a mint arrow from X to Y. The data alone could not do this step.",
    "A second explanation arrives and it is wrong: \"Y happened because of Z\". The pink dashed line pulls on the graph, but the data do not agree with this statement. The paper calls this conflict the Causal Tug-of-War. Under conditions that the authors prove, the learner rejects the explanation and does not bend the graph to fit it.",
    "Inside the frame: the theory, and an interactive method built on it. Outside: explanations written by LLMs, and large real graphs."
  ],
  parts: [
    ["CAUSAL GRAPH · TOY EXAMPLE", "Nodes are variables, an arrow means \"directly causes\". Three variables invented for the picture.", 0],
    ["X → Y or Y → X ?", "The limit of observational causal discovery: several graphs imply the same statistical dependencies, so data without experiments cannot choose between them.", 0],
    ["EXPERT EXPLANATION", "A statement about why an outcome happened, given by a person. It carries causal knowledge that is not in the data table.", 1],
    ["WRONG EXPLANATION", "An explanation that comes from a false belief. Human explanations are not reliable, so the learner must be able to detect this case.", 2],
    ["CAUSAL TUG-OF-WAR / the data disagree", "The paper's name for the conflict between what an explanation claims and what the data support.", 2],
    ["REJECTED", "The proven property: a misspecified explanation is refused and not absorbed into the model, when the stated conditions hold.", 2]
  ],
  asks: [
    ["Why can data not give the direction?", "Correlation is symmetric. \"Rain and wet streets occur together\" does not say which causes which. Only with more variables, experiments or assumptions can some arrows be fixed. Graphs that data cannot separate form an equivalence class."],
    ["How is this connected to XAI?", "It turns the usual direction around. XAI uses causal models to produce explanations. Here explanations are the input and a causal model is the output. The word \"explanation\" means a human's statement, not an attribution map."],
    ["How can data reject an explanation if data cannot orient the edge?", "Data cannot choose inside an equivalence class, but they can exclude everything outside it. If the explanation implies a dependency pattern that the data contradict, it loses. If it stays inside the class, I would expect it cannot be checked; the conditions in the paper should say."]
  ],
  gaps: "the formal definition of an explanation, the conditions of the rejection theorem, and how Causal Interactive Learning was evaluated."
},

"151550": {
  plain: "This is about attribution methods for image models (saliency maps, Integrated Gradients and others), not LLM internals. Every such method says \"this region was important\", and nobody has fixed what important means. The authors write down two precise types of contribution a region can have. Then they build test cases where the true contribution of each region is known and verified, and check if the methods recover it. Mostly they do not.",
  beats: [
    "The grid is an input image and the violet glow is an attribution map on top of it: brighter means the method calls this region more important for the model's decision. The title carries the open question in the quotation marks. Important how? Because the model reads it? Because removing it changes the output?",
    "The map is taken away and the plain image is back. Two mint boxes mark two regions. Each has a contribution of a different, defined type. The line below says how this differs from normal practice: the contributions are established and verified first, without any attribution method. Only then are methods scored against them.",
    "An attribution map is laid over the verified regions. It is bright on the type 1 region and dark on the type 2 region, whose box turns pink: missed. The pink text on the right is the second finding: how well methods do depends strongly on which behaviour of the model is being explained.",
    "Inside the frame: a framework with verified contributions. Outside: which methods fail and how badly, and inputs that are not images."
  ],
  parts: [
    ["INPUT IMAGE", "The input to a vision model, drawn as a grid of regions. The two soft blobs are the regions that matter in this toy case.", 0],
    ["ATTRIBUTION: \"IMPORTANT\"", "A map from any attribution method: one score for each input region, computed for one input and one output.", 0],
    ["contribution type 1", "The first of the two kinds of importance the paper defines. The abstract does not say what it is.", 1],
    ["contribution type 2", "The second kind. Also not defined in the abstract. The film can only show that there are two and that they sit in different regions.", 1],
    ["ESTABLISHED FIRST · VERIFIED", "The ground truth is fixed before any method runs and can be checked. Finding the truth and grading the methods are two separate steps.", 1],
    ["ATTRIBUTION MAP · SCHEMATIC", "An illustration of the result, not a measured map: methods capture some contributions and miss others.", 2],
    ["type 2: missed", "A region with a verified contribution that the attribution map does not mark.", 2],
    ["RESULTS DIFFER STRONGLY / BETWEEN MODEL BEHAVIOURS", "The same method works well for explaining one behaviour of the model and badly for another.", 2]
  ],
  asks: [
    ["What could the two types be?", "The abstract does not say. A common split in this literature, as my guess: a region that is enough to produce the output alone, and a region without which the output is lost. Sufficiency and necessity. Read the paper before you rely on this."],
    ["Why is separating truth from scoring a big point?", "The usual test deletes the top-attributed pixels and watches the output drop. That test uses the model on inputs it never saw and mixes up the method with the metric. With a verified ground truth you compare the map with a known answer."],
    ["Does this matter for attribution in LLMs?", "The same question applies to attribution patching and gradient-times-input on tokens: which sense of importance does the number estimate? The paper tests images only, so the answer for text is open."]
  ],
  gaps: "the two definitions, how contributions are verified, which methods and models were tested, and what \"model behaviours\" refers to."
},

"152905": {
  plain: "This is about how to evaluate explanations, not about model internals. The best test of an explanation is a user study: show it to people and measure if it helps them. That is slow and costly. So most papers report proxy metrics that say little about usefulness. This paper asks: can a multimodal LLM play the participant? It gives the same explanations and the same questions to people and to nine MLLMs and compares the answers.",
  beats: [
    "Left: an explanation that has to be judged, here a heat map over an image. Right: five gold pins, the human participants of a user study. They look at the explanation and answer questions about it. This is the gold standard, and it is the expensive part.",
    "A row of nine violet squares appears below the people: nine multimodal LLMs, called through their APIs. Thin lines connect people and models. Both groups get the same explanation and the same questions, and the answers are compared. The questions are \"purpose-grounded\": they test what the explanation is for.",
    "The squares turn mint: every model's answers go in the same direction as the human answers. Two squares are brighter. GPT-5 mini is the closest to the users overall. GPT-5 is the best on the tasks that need complex visual reasoning. Top right: five purpose areas were tested.",
    "Inside the frame: nine APIs and five areas. Outside: how close the agreement is in numbers, and open-weight models as judges."
  ],
  parts: [
    ["AN EXPLANATION TO JUDGE", "The stimulus of the study: the output of some XAI method, such as an attribution map. It is the thing being evaluated, and the abstract does not say which methods.", 0],
    ["HUMAN PARTICIPANTS", "People in a user study. Their responses are the reference that the MLLMs have to reproduce.", 0],
    ["9 MLLM APIS", "Nine commercial multimodal LLMs. Each gets the image of the explanation and the question as a prompt and answers in the place of a person.", 1],
    ["same questions, / compare answers", "The test of the surrogate: does the model respond to an explanation as the users did?", 1],
    ["GPT-5 mini / closest to users", "The model whose responses align best with the human ones across the tests.", 2],
    ["GPT-5 / best on complex visual tasks", "The stronger model is better where the task needs harder visual reasoning.", 2],
    ["5 PURPOSE AREAS TESTED", "Five kinds of purpose an explanation can serve. The abstract gives the number, not the list.", 2]
  ],
  asks: [
    ["What is a \"purpose-grounded\" metric?", "A metric tied to a job the explanation should do. A typical example from XAI: after seeing the explanation, can you predict what the model will do on a new input? A person or an MLLM can take the same test, so the scores can be compared."],
    ["Is this the same idea as autointerp?", "Close. In autointerp an LLM stands in for a person who reads top activations and writes or scores a label. Here an MLLM stands in for a participant of a user study. Both replace human judgement with a model and both need a check against humans."],
    ["Can I stop running user studies?", "The authors say no. The models \"trend positively\", which is weaker than \"agree\". They position it as a cheap first filter that complements user tests and is better than proxy metrics alone."]
  ],
  gaps: "the five purpose areas, the nine models, the XAI methods judged, and the size of the agreement with humans."
},

"153488": {
  plain: "A theory paper about TRAK, a popular method for training data attribution: for one prediction, give every training example a score for how much it influenced the result. TRAK is fast because it makes two approximations. Nobody had shown when these are accurate. This paper works out the error of each one. The result: single scores can be far off, but the examples with high influence still come out clearly above the ones with low influence.",
  beats: [
    "A scatter plot. Each dot is one training example. Left to right: its true influence on a test prediction, which you would get by retraining the model without it. Up: the score TRAK gives it. On the diagonal line the two would be equal. The dots hang below the line, and each pink vertical line is the error of one score.",
    "Right: the two approximations inside TRAK, in gold. ① The neural network is replaced by a kernel machine, a linear model on gradient features. ② The effect of leaving one example out is computed with a closed formula and not by retraining. Each of the two steps adds error. The paper quantifies both.",
    "A dashed mint line is drawn across the plot. The dots with high true influence, now mint, all lie above it. The dots with low influence all lie below. So the two groups stay separated on the TRAK axis although the exact values are wrong. For finding the most influential examples, that is what you need.",
    "Inside the frame: TRAK only, with theory and simulations. Outside: exact influence values, which are not recovered, and other attribution methods."
  ],
  parts: [
    ["TRUE INFLUENCE OF A TRAINING EXAMPLE", "The change in the model's output on a test input when this one example is removed from training and the model is retrained. Too costly to compute at scale.", 0],
    ["TRAK ESTIMATE", "The score from TRAK (Tracing with the Randomly-projected After Kernel), a data attribution method from 2023. Computed from projected gradients, without retraining.", 0],
    ["exact", "The diagonal: where estimate and truth would agree. The plot is schematic, not data from the paper.", 0],
    ["pink = error of one score", "The vertical distance of a dot from the diagonal: how wrong the single score is.", 0],
    ["① model ≈ kernel machine", "Linearise the network around its trained weights. The gradient of the output with respect to the weights becomes the feature vector of each example.", 1],
    ["② leave-one-out ≈ a closed form", "For linear models there is a formula for the effect of removing one data point. TRAK applies it to the linearised model. The abstract calls it ALO, approximate leave-one-out.", 1],
    ["HIGH-INFLUENCE GROUP / STAYS ABOVE THE REST", "The main theorem in words: the approximations keep the separation between strongly and weakly influential points.", 2]
  ],
  asks: [
    ["How does TRAK relate to influence functions?", "Same goal. Classical influence functions need the inverse Hessian of the full network. TRAK avoids that: it projects the gradients to a small random dimension and treats the model as linear in that space. This makes it cheap enough for large models."],
    ["Why can the scores be wrong and the ranking still useful?", "The errors shrink or shift the scores, as in the plot where all dots sit below the diagonal. A distortion of this kind changes values but keeps the big ones above the small ones. The paper proves the gap between the two groups survives."],
    ["What does this mean when I use TRAK?", "Trust the top of the list, not the numbers. \"These are the most influential examples\" is supported. \"Removing this example changes the logit by this amount\" is not."]
  ],
  gaps: "the size of the errors, the conditions under which the separation holds, and where TRAK breaks down."
},

"156138": {
  plain: "A human study, not model internals. A reinforcement learning agent recommends actions to a person, who must accept or override each one. An explanation is shown with each recommendation. The question: does the type of explanation change how people rely on the agent? The agent, the task and the level of detail are kept fixed. Only the explanation mechanism varies, among Shapley values, saliency, and a new one based on reward decomposition.",
  beats: [
    "The box is what the participant sees: the agent recommends an action, and the person must choose to adopt it or to override it. This repeats many times. Sometimes the recommended action is the best one, sometimes it is not, and the person does not know which case it is.",
    "A table is set up, still empty. Rows: the three explanation mechanisms, Shapley, saliency and AAA. Columns: the recommended action was really optimal, or it was suboptimal. Each cell will show what people did. Good behaviour is: adopt in the left column, override in the right one.",
    "The cells fill. Shapley: people are cautious in both columns. Saliency: people adopt more in both columns, also when the action is bad, which is the pink cell. AAA: people adopt most when the action is good. The number on the right comes from the second study: against no explanation, AAA improves the detection of good recommendations by 89%.",
    "The last cell fills in pink: with AAA people still over-rely on bad recommendations. Inside the frame: two controlled studies with one policy and one task. Outside: other tasks, other agents, expert users."
  ],
  parts: [
    ["RL AGENT · TOY EXAMPLE", "A trained reinforcement learning policy used as decision support. \"Turn left\" is an invented example of a recommendation.", 0],
    ["Adopt or override?", "The decision the participant makes for every recommendation. The share of adopted recommendations is what the study measures as reliance.", 0],
    ["ACTION IS OPTIMAL / ACTION IS SUBOPTIMAL", "The experimenters control whether the recommended action is in fact the best one. They also control whether the explanation shown is truthful.", 1],
    ["SHAPLEY", "Feature attribution by Shapley values: how much each input feature of the state contributed to the choice of the action.", 1],
    ["SALIENCY", "A map that highlights which parts of the observation the policy was sensitive to.", 1],
    ["AAA · reward decomposition", "Action Advantage Attribution, the paper's mechanism. The reward is split into named components, and the explanation shows on which components the action is better than the alternatives.", 1],
    ["DOES THE HUMAN ADOPT THE ADVICE?", "What each cell reports. \"Appropriate adoption\" means adopting good advice; \"over-reliance\" means adopting bad advice.", 1],
    ["+89%", "Study 2 with 70 people: improvement in detecting appropriate recommendations with AAA, relative to no explanation.", 2]
  ],
  asks: [
    ["Why does saliency make people accept bad advice?", "The study reports the effect, not the cause. A common reading in this field: a saliency map looks like evidence that the agent \"looked at the right things\", whether or not the action is good. It persuades without informing."],
    ["Why would reward decomposition work better?", "It speaks in terms of the goal: this action is better for speed and worse for safety. A person can compare that with what they know about the task. AAA was the only condition where understanding the explanation predicted appropriate adoption."],
    ["What is the lesson for interpretability tools?", "An explanation is an intervention on the user. Two faithful explanations of the same policy can push human decisions in different directions. So a tool for people needs a behavioural test, not only a faithfulness score."]
  ],
  gaps: "the task and the agent, how AAA is computed, and the adoption rates in each cell (the film's cell words are summaries, not numbers)."
},

"139598": {
  plain: "This is explainable AI for graph neural networks on molecules, not LLMs. A GNN gets a molecule as a graph, atoms as nodes and bonds as edges, and predicts a property. An explainer marks the atoms that drove the prediction. To grade explainers you need to know the right atoms. Earlier benchmarks used artificial graphs for that. B-XAIC uses real molecules and tasks where chemistry tells you which substructure is the reason for the label.",
  beats: [
    "A molecule drawn as a graph. Each ball is an atom, each line a bond. The mint part on the right, one N with two O, carries the label \"known rationale\": this group of atoms is the reason why the molecule has its label in this task. That is known from how the task is defined, before any model is trained.",
    "A GNN is trained on the task and an explainer is run on its prediction for this molecule. The explainer marks the pink atoms on the left as important. They are not the mint ones. The text on the right gives the measure: the overlap between the explainer's atoms and the known rationale.",
    "The finding in one line, in pink: on this benchmark, existing explainers for GNNs often mark atoms away from the rationale. The picture stays the same, with pink and mint on opposite ends of the molecule.",
    "Inside the frame: B-XAIC, molecular graphs, several tasks. Outside: which explainer is best, and graphs that are not molecules. The abstract has no scores."
  ],
  parts: [
    ["A REAL MOLECULE · TOY DRAWING", "The benchmark uses real molecular data. This drawing is a simplified example, not a molecule taken from the dataset.", 0],
    ["N / O", "Atom types: nitrogen and oxygen. The unlabelled balls stand for carbon atoms. N with two O is a nitro group, a typical substructure that decides a property.", 0],
    ["known rationale", "The ground truth of the benchmark: the atoms that are the real reason for the label. The label is assigned by a rule about substructures, so the reason is known.", 0],
    ["explainer's atoms", "The output of a GNN explanation method: the nodes it scores as most important for this prediction.", 1],
    ["OVERLAP WITH THE RATIONALE = FAITHFULNESS, MEASURED DIRECTLY", "The benchmark's measure. If the GNN solves the task, a faithful explainer must point at the rationale atoms.", 1],
    ["EXISTING EXPLAINERS: / OFTEN OFF THE RATIONALE", "The summary of the evaluation: current GNN explainers show clear limitations on real molecules.", 2]
  ],
  asks: [
    ["Why is known ground truth so valuable?", "It is the same trick as planting a feature and checking if your SAE finds it. Without it you grade an explainer with proxy metrics such as deletion curves. With it you can say right or wrong for each atom."],
    ["Could the GNN be right for another reason?", "Yes, and this is the weak point of every such benchmark. If the model uses a correlated shortcut and not the rationale, an honest explainer points at the shortcut and gets a bad grade. The abstract does not say how this case is excluded."],
    ["What is a GNN, for someone from transformers?", "Each atom has a vector. In each layer an atom updates its vector from its bonded neighbours. It is attention restricted to the edges of the graph. After a few layers the vectors are pooled into one prediction for the molecule."]
  ],
  gaps: "the tasks and their rationales, the explainers and GNN architectures tested, the overlap metric, and all scores."
}

});
