"use strict";
/* Reference entries, written by hand. Copy this voice. See SCENES.md, "The words beside the film". */
RUSH.context({

"149581": {
  plain: "LLMs often miscount small sets of objects. You would guess the model never computed the count. This paper follows the count through the layers and finds it is there, correct, up to the last layer. It gets lost in the very last step: the unembedding matrix that turns the hidden state into token scores.",
  beats: [
    "The glass slabs are the layers of one LLM, bottom to top. Each column is one token of the prompt on the right. Light runs up the columns as the model computes. At the top the model outputs the token \"2\", but there were three objects.",
    "Now only the last column is lit: the residual stream at the final token, where the answer is produced. At every layer a linear probe is trained on that vector to predict the true count. The probe gets it right all the way up. So the count is inside the model.",
    "The two arrows live in the hidden-state space. Mint is the direction along which the count changes. Pink is the direction the unembedding uses to score digit tokens. They are at a right angle, so the digit scores do not move when the count moves. A small update rotates pink onto mint and the answer becomes 3.",
    "The dashed frame holds what was tested: six models, counts from 0 to 9. The red lines are outside it. The authors suggest other tasks may fail the same way, but they did not test that."
  ],
  parts: [
    ["LLM · 1 OF 6 TESTED", "One stack stands in for six models. The abstract does not name them.", 0],
    ["TOY EXAMPLE", "A made-up prompt of the kind the paper uses. Not copied from the paper.", 0],
    ["probe reads 3", "A linear classifier trained on the residual vector of the last token. Input: the vector. Output: the count.", 1],
    ["count axis", "The direction found by the probe. Move along it and the encoded count goes up.", 2],
    ["digit readout", "The columns of the unembedding matrix W_U for the tokens \"0\" to \"9\". A digit gets a high score only if the hidden state points along its column.", 2],
    ["≈0.001%", "Share of weights changed. The update is a LoRA on W_U only, aimed with the probe direction.", 2]
  ],
  asks: [
    ["If the probe can read it, why can the model not?", "The probe is a new linear map trained for this one job. The model must use its fixed map W_U, and that map looks in a direction where the count is not written."],
    ["How is this different from a normal fine-tune?", "It only touches the output matrix and only along a known direction. Nothing about how the count is computed changes."]
  ],
  gaps: "which six models, which layer the probe direction is taken from, and the accuracy before the fix."
},

"139059": {
  plain: "You judge an SAE by its benchmark scores: reconstruction, autointerp, sparse probing, causal editing. This paper asks what a meaningless dictionary would score on the same benchmarks. If random directions score the same, the benchmark tells you nothing about whether the SAE found real features.",
  beats: [
    "The beam on the left is an activation vector going into an SAE (the prism). The dots on the right are its latents. Here the activations are synthetic: the authors built them by adding up known \"planted\" features, so they know the right answer. The SAE explains about 71% of the variance, which looks fine.",
    "Same SAE. Now each latent is compared with the planted features. Mint: this latent matches a planted feature. Dark: it matches none. Only 7 to 9% of the planted features were found, for three of the four SAE types.",
    "Now real model activations, where nobody knows the true features. Each pair of bars is one benchmark. Mint is a trained SAE. Pink is a baseline where the feature directions or the firing patterns are random. The bars are almost the same height.",
    "Inside the frame: what was run. Outside: what you would want to know next and the paper does not answer."
  ],
  parts: [
    ["planted features", "Known directions the authors add together to make fake activations. Because they made them, they can check which ones the SAE found.", 0],
    ["TRAINED SAE", "One of four SAE architectures, trained on those fake activations in the normal way.", 0],
    ["VARIANCE EXPLAINED", "How well the SAE output rebuilds its input. 100% means perfect reconstruction.", 0],
    ["recovered", "A latent whose decoder direction lines up with one planted feature.", 1],
    ["INTERP", "Autointerp score: can an LLM describe when the latent fires. 0.90 trained, 0.87 random.", 2],
    ["PROBING", "Sparse probing: predict a label from a few latents. 0.72 trained, 0.69 random.", 2],
    ["EDITING", "Causal editing: change a latent and check the model output changes as described. 0.72 trained, 0.73 random.", 2]
  ],
  asks: [
    ["How can a random dictionary look interpretable?", "With enough random directions, some line up with real structure by chance, and an LLM can describe almost any set of top-activating texts. The score rewards that."],
    ["Does this mean SAE features are noise?", "No. It means these three scores cannot tell a good SAE from a random one. The features may be fine; the test cannot show it."]
  ],
  gaps: "which model the real activations come from, and how exactly the random baselines are built."
},

"150936": {
  plain: "During training the loss sometimes sits flat for a long time and then drops at once: grokking, or the moment induction heads form. Usually you see this only when it happens. This paper builds one small matrix from the network at each checkpoint and shows that a number computed from its eigenvalues moves before the loss does.",
  beats: [
    "A training curve. Left to right is training time, up is loss. The violet line stays flat, then falls. That fall is what the paper calls a phase transition: the network picks up a new ability in a short window. The curve is a drawing, not data from the paper.",
    "The two gold dots x₁ and x₂ are two examples from the training set. From the network at one checkpoint and such pairs of examples, the authors build the grid: the 2-datapoint reduced density matrix. Then they take its eigenvalues (the \"spectrum\"). They repeat this at every checkpoint.",
    "The mint line is the spectral heat capacity: one number per checkpoint, computed from those eigenvalues. It peaks while the loss is still flat. So a peak tells you a drop is coming. The shape and timing here are schematic.",
    "Inside the frame are the four training setups where this was checked. Outside: how many steps of warning you get, and runs at real scale. The abstract gives neither."
  ],
  parts: [
    ["loss", "Ordinary training loss of the network being watched.", 0],
    ["x₁ x₂", "Two inputs from the training data. Nothing special about these two; the matrix is built over pairs of examples.", 1],
    ["2-DATAPOINT REDUCED DENSITY MATRIX", "A small matrix that summarises how the current network treats pairs of examples. The name is from quantum chemistry. The abstract gives no formula, so the grid is a placeholder.", 1],
    ["spectrum", "The eigenvalues of that matrix. Every number in this paper is computed from them.", 1],
    ["heat capacity", "In physics it peaks when a material changes phase, like ice melting. Here the same formula is applied to the eigenvalues instead of energies.", 2],
    ["PARTICIPATION RATIO", "How many eigenvalues carry most of the weight. About 1 means the change happens along one direction, 10 means along about ten.", 2]
  ],
  asks: [
    ["Why is it called a density matrix?", "In quantum chemistry you cannot describe all electrons at once, so you keep only the statistics of pairs. The authors copy that idea: pairs of data points instead of the whole dataset. This is my reading of the name."],
    ["Where is the interpretability?", "The top eigenvectors of the matrix can be read directly, the abstract says. So you learn not only when a transition comes but which examples or directions take part in it."],
    ["How is this different from a probe?", "A probe needs a label for the ability you expect. This needs no label, so it can flag a change you did not plan to look for."]
  ],
  gaps: "the formula for the matrix, which layer or quantity it is built from, and how early the warning comes."
},

"139846": {
  plain: "This is explainable AI for image models, not LLM internals. An \"explainer\" is an attribution method such as Grad-CAM or Integrated Gradients. To rank explainers, people compare their heat maps with a region marked by a human and report one overlap score. This paper shows the ranking depends on small choices in how that score is computed.",
  beats: [
    "The grid is one attribution map: one cell per image region, brighter means \"this region mattered more for the model's prediction\". The dashed mint box is the ground-truth mask, the region a human marked as the real evidence. The score is how much the bright cells fall inside the box. On the right, Explainer A scores higher than Explainer B.",
    "Nothing about the model or the maps changes. The gold slider is one evaluation setting. On the left the map is used as it is, with soft values. On the right it is first cut at a threshold: cells above it become 1, the rest 0. The grid shows the same map after the cut.",
    "With the new setting the bars swap: B is now first. The explainers did not change, only the scoring did. The bar heights are schematic, the abstract has no numbers.",
    "Inside the frame are the five choices the paper varies together. Outside is what it does not measure: how often rankings flip, and whether any of these scores agrees with human experts."
  ],
  parts: [
    ["ATTRIBUTION MAP OF EXPLAINER A", "Computed for one input and one prediction, by running the explainer on the model. It is the size of the input, not a weight matrix. A new input gives a new map.", 0],
    ["ground-truth mask", "A region drawn by a person: where the object or the lesion is. It is the answer the map is compared with.", 0],
    ["EXPLAINER A / EXPLAINER B", "Two attribution methods run on the same model and image. The abstract does not name which methods were tested.", 0],
    ["ALIGNMENT RANK", "Order of the explainers by overlap score, averaged over a dataset.", 0],
    ["soft / hard, high threshold", "Soft: use the map values directly. Hard: binarise the map first, then count overlap, as in IoU. The threshold decides how much of the map survives.", 1],
    ["RANK FLIPS", "The winner changes although only the evaluation setting changed.", 2]
  ],
  asks: [
    ["Why does a threshold change the winner?", "A map with one sharp peak keeps its peak after the cut. A wide, soft map loses most of its mass. So the cut helps one map shape and hurts the other."],
    ["What does this mean for me?", "A table that says \"method A has the best alignment\" is only valid for the settings used. Report the settings, or test several."]
  ],
  gaps: "which explainers, which datasets, and any numbers on how large the effect is."
},

"148658": {
  plain: "The model here is CLIP, not an LLM. Its image encoder turns an image into a vector, and the image is classified by comparing that vector with text vectors of the class names. The SAE is trained on that image vector. The paper uses the SAE to compute a small correction to the vector, with no labels and no human choosing a feature, and the classification gets a bit better.",
  beats: [
    "Left: the input image. It goes through the frozen CLIP image encoder (not drawn) and comes out as one activation vector: the bright beam. The prism is a top-k SAE trained on many such vectors. The dots on the right are its latents; three are active for this image.",
    "The three active latents are multiplied by a factor (gold). The SAE decoder turns the amplified latents back into a vector. The difference between that and the normal decoding is the steering vector. It flies back and is added to the CLIP activation. So the thing being steered is CLIP; the SAE only computes the direction.",
    "The bars are accuracy gains over plain zero-shot CLIP. Mint: the method as described, best case +4.12%. Violet: a separate experiment where the features to amplify are chosen with knowledge of the right answer, best case +21.44%.",
    "Inside the frame: one encoder, nine datasets. The first red line is the real open problem. Knowing which features to amplify is worth five times more than amplifying all active ones, and nobody knows how to pick them without labels."
  ],
  parts: [
    ["INPUT IMAGE", "A test image. No class label is used at any point.", 0],
    ["ACTIVATION OF THE FROZEN CLIP IMAGE ENCODER", "The vector the image encoder outputs for this image. It plays the role the residual stream plays in your LLM work. The abstract does not say which layer.", 0],
    ["TOP-K SAE", "An SAE that keeps only the k largest latents. Trained on encoder activations of unlabeled images from the same dataset.", 0],
    ["amplify", "Scale up the latents that are already active for this image. No feature is picked by hand.", 1],
    ["steering vector", "decode(amplified latents) minus decode(latents). It is added to the CLIP activation before the comparison with the class names.", 1],
    ["LABEL-FREE", "No class labels and no human picks a feature. The rule \"amplify what is already active\" is the same for every image.", 2],
    ["UPPER BOUND", "The gain if you could pick the right features. Found by selecting features with the true labels, so it is a ceiling, not a usable method.", 2]
  ],
  asks: [
    ["Why is the SAE on an image and not on an LLM?", "CLIP's image encoder is a transformer too. The SAE reads its activations, not pixels. The film skips drawing the encoder between the image and the beam."],
    ["How is this different from the steering I know?", "Usually you find one feature, such as gender bias, and scale it by hand. Here nobody chooses. Every input amplifies its own active features, which pushes it away from the average input."],
    ["Why would amplifying what is already there help?", "The authors show it equals moving the vector further from the SAE's centroid, the average activation. That makes the image more distinct from other classes. It is a small effect: about 4 points at best."]
  ],
  gaps: "which CLIP layer, the value of k, and the amplification factor."
},

"155845": {
  plain: "A recommender system keeps one dense vector per user, learned from what the user clicked or rated. This paper treats that vector the way you treat a residual stream activation: train an SAE on the vectors of all users, and each latent becomes a readable habit, a \"behavioural mode\". Then you can search users by typing text.",
  beats: [
    "Left: one user, stored as a dense embedding. It comes from a recommender trained on interaction logs: either SVD of the user-by-item matrix, or a sequence transformer (SASRec, BERT4Rec) that reads the user's watch history like a sentence. Nobody can say what a coordinate means, so the output is marked opaque.",
    "The dials in the middle are SAE latents. The SAE was trained on the embeddings of all users. For this user three latents are active and the rest are zero. Each latent got a name from an LLM that looked at what its top users watched. The names shown are made up.",
    "The box on top is a text query. It is matched against the latent names, not against the embeddings. The matching latent lights up. All users where that latent is active are returned. That set of users is the \"audience\": a marketing word, a noun, for the group of people you want to reach.",
    "Inside the frame: three kinds of embedding and a synthetic test with known modes. Outside: recommenders at production size, and whether a user would agree with the label put on them."
  ],
  parts: [
    ["user #4117 · DENSE EMBEDDING", "One vector for one user, produced by the recommender. The SAE input. One vector per user, not per token.", 0],
    ["SAE MODES · TOY EXAMPLE", "SAE latents over user vectors. The paper calls them behavioural modes. These five names are invented for the picture.", 0],
    ["opaque / readable", "Before: a list of numbers. After: a short list of named modes with strengths.", 1],
    ["TEXT QUERY", "A plain-language description of the users you want.", 2],
    ["query hits this mode", "The query text is compared with the names of the latents. The best match selects a latent.", 2],
    ["audience", "The set of users for whom the selected latent is active. This is the output of the retrieval.", 2],
    ["ZERO-SHOT", "The recommender never saw text. Text enters only through the names given to the latents afterwards.", 2]
  ],
  asks: [
    ["Once I have the active features of a user, what do I do with them?", "Two uses in the paper. Describe a user in words. And go the other way: start from words and find all users with a matching feature, for targeting or analysis."],
    ["Is this the same as an SAE on an LLM?", "Same tool, different data. The \"dataset\" is one vector per user instead of one per token, so it is much smaller, and the features describe habits instead of text concepts."],
    ["Does it retrieve better than a baseline?", "No. Accuracy is about the same as classical sparse methods and text-embedding baselines. The claimed gain is that the features are more distinct."]
  ],
  gaps: "how the names are generated and checked, and the SAE size."
},

"154318": {
  plain: "This is not about LLM internals. It is about classical interpretable models for tables, such as a linear formula or a small decision tree. Today these are built for a human to read. But more and more the reader is a coding agent doing the data analysis. So the authors let an agent loop invent new model types that an LLM can read well.",
  beats: [
    "The card is the printout of a small fitted regression model: what you get from print(model). There are two different \"models\" in this paper. This small one is fitted to a table. The other is the LLM that reads the printout. The test: ask the LLM a what-if question and check its answer against what the small model really outputs. If it is right, the printout is \"simulatable\".",
    "The plot has one point per generation. Right is better prediction on held-out data. Up is a higher share of what-if questions the LLM answers correctly. An agent writes the code for a new regressor class, both scores are measured, the best ones are kept and changed again. This loop is the autoresearch part. The path is a schematic.",
    "The evolved regressors are then given as a library to coding agents that solve data-analysis tasks. On the BLADE benchmark their score goes up, by 73% in the best case.",
    "Inside the frame: regression on tabular data only. Outside: whether a person can read these printouts, and any other type of data."
  ],
  parts: [
    ["A FITTED MODEL AS TEXT", "The string a scikit-learn style model prints after fitting. Here a made-up linear formula.", 0],
    ["LLM reads only this text", "The LLM gets the printout and a question. It cannot run the model or see the data.", 0],
    ["SIMULATABLE ✓", "The LLM predicted the small model's output from the text alone.", 0],
    ["PREDICTIVE PERFORMANCE", "Accuracy of the small regressor on new rows.", 1],
    ["LLM-GRADED SIMULATABILITY", "Share of a test suite of questions about the model that an LLM answers correctly from the printout.", 1],
    ["generations", "Rounds of the loop. In each round the agent proposes new regressor code, starting from the best so far.", 1],
    ["up to 73%", "Best-case relative gain on BLADE, a data-science benchmark for agents, for Copilot CLI, Claude Code and Codex.", 2]
  ],
  asks: [
    ["How is this interpretability of LLMs?", "It is not. The conference track is \"interpretability\" in the wide sense. Here the LLM is the reader of the explanation, not the thing explained."],
    ["Is this autoresearch?", "Yes. An agent proposes code, a fixed benchmark scores it, and the loop repeats without a person. What is evolved is a Python library of regressors, not an LLM."],
    ["Why would a model need to be readable by an agent?", "An agent that fits a black-box model can report a score but cannot say why. If it can read the fitted model, it can reason about it in the analysis it writes."]
  ],
  gaps: "what the evolved regressors look like, and how many generations were run."
}

});
