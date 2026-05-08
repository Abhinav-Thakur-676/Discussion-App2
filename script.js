const questionList =
  document.getElementById("questionList");

const rightPane =
  document.getElementById("rightPane");

const searchInput =
  document.getElementById("searchInput");

const newQuestionBtn =
  document.getElementById("newQuestionBtn");

let questions =
  JSON.parse(localStorage.getItem("questions")) || [];

/* SAVE */

function saveQuestions(){

  localStorage.setItem(
    "questions",
    JSON.stringify(questions)
  );
}

/* QUESTION FORM */

function renderQuestionForm(){

  rightPane.innerHTML = `

    <h2>Ask Question</h2>

    <form id="questionForm">

      <input
        type="text"
        id="title"
        placeholder="Title"
        required
      >

      <textarea
        id="question"
        placeholder="Your Question"
        required
      ></textarea>

      <button type="submit">
        Submit
      </button>

    </form>
  `;

  document
    .getElementById("questionForm")
    .addEventListener("submit", addQuestion);
}

/* ADD QUESTION */

function addQuestion(e){

  e.preventDefault();

  const title =
    document.getElementById("title").value.trim();

  const question =
    document.getElementById("question").value.trim();

  questions.push({
    title,
    question,
    votes:0,
    responses:[]
  });

  saveQuestions();

  loadQuestions();

  e.target.reset();
}

/* LOAD QUESTIONS */

function loadQuestions(filtered = questions){

  questionList.innerHTML = "";

  filtered.sort((a,b) => b.votes - a.votes);

  filtered.forEach((q,index) => {

    const div =
      document.createElement("div");

    div.classList.add("question-box");

    div.innerHTML = `

      <h3>${q.title}</h3>

      <p>${q.question}</p>

      <div class="vote-section">

        <button class="vote-btn up">
          +
        </button>

        <span>${q.votes}</span>

        <button class="vote-btn down">
          -
        </button>

      </div>
    `;

    div.addEventListener("click", () => {
      showQuestion(index);
    });

    /* UPVOTE */

    div.querySelector(".up")
      .addEventListener("click",(e)=>{

      e.stopPropagation();

      q.votes++;

      saveQuestions();
      loadQuestions(filtered);
    });

    /* DOWNVOTE */

    div.querySelector(".down")
      .addEventListener("click",(e)=>{

      e.stopPropagation();

      q.votes--;

      saveQuestions();
      loadQuestions(filtered);
    });

    questionList.appendChild(div);
  });
}

/* SHOW QUESTION */

function showQuestion(index){

  const q = questions[index];

  q.responses.sort((a,b)=>b.votes-a.votes);

  rightPane.innerHTML = `

    <h2>Question</h2>

    <div class="question-box">

      <h3>${q.title}</h3>

      <p>${q.question}</p>

      <div class="vote-section">

        <button class="vote-btn" onclick="voteQuestion(${index},1)">
          +
        </button>

        <span>${q.votes}</span>

        <button class="vote-btn" onclick="voteQuestion(${index},-1)">
          -
        </button>

      </div>

    </div>

    <button
      class="resolve-btn"
      onclick="resolveQuestion(${index})"
    >
      Resolve
    </button>

    <h2 style="margin-top:20px;">
      Previous Answers
    </h2>

    <div id="responses">

      ${
        q.responses.map((r,rIndex)=>`

          <div class="response-box">

            <h4>${r.name}</h4>

            <p>${r.comment}</p>

            <div class="vote-section">

              <button
                class="vote-btn"
                onclick="voteResponse(${index},${rIndex},1)"
              >
                +
              </button>

              <span>${r.votes}</span>

              <button
                class="vote-btn"
                onclick="voteResponse(${index},${rIndex},-1)"
              >
                -
              </button>

            </div>

          </div>

        `).join("")
      }

    </div>

    <h2 style="margin-top:20px;">
      Add Response
    </h2>

    <form id="responseForm">

      <input
        type="text"
        id="name"
        placeholder="Name"
        required
      >

      <textarea
        id="comment"
        placeholder="Comment"
        required
      ></textarea>

      <button type="submit">
        Submit
      </button>

    </form>
  `;

  document
    .getElementById("responseForm")
    .addEventListener("submit",(e)=>{

      e.preventDefault();

      const name =
        document.getElementById("name")
        .value
        .trim();

      const comment =
        document.getElementById("comment")
        .value
        .trim();

      q.responses.push({
        name,
        comment,
        votes:0
      });

      saveQuestions();

      showQuestion(index);
    });
}

/* QUESTION VOTE */

function voteQuestion(index,val){

  questions[index].votes += val;

  saveQuestions();

  loadQuestions();

  showQuestion(index);
}

/* RESPONSE VOTE */

function voteResponse(qIndex,rIndex,val){

  questions[qIndex]
    .responses[rIndex]
    .votes += val;

  saveQuestions();

  showQuestion(qIndex);
}

/* RESOLVE */

function resolveQuestion(index){

  questions.splice(index,1);

  saveQuestions();

  loadQuestions();

  renderQuestionForm();
}

/* SEARCH */

searchInput.addEventListener("input",()=>{

  const value =
    searchInput.value.toLowerCase();

  if(value === ""){

    loadQuestions();

    return;
  }

  const filtered =
    questions.filter(q =>

      q.title.toLowerCase().includes(value)
      ||
      q.question.toLowerCase().includes(value)
    );

  loadQuestions(filtered);
});

/* NEW QUESTION */

newQuestionBtn.addEventListener(
  "click",
  renderQuestionForm
);

/* INITIAL */

renderQuestionForm();

loadQuestions();