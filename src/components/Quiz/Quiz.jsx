// import React, { useRef, useState } from 'react'
// import './Quiz.css'
// import {data} from '../../assets/data'; //local data file
// const Quiz = () => {

//   let [index,setIndex] = useState(0);
//   let [question,setQuestion] = useState(data[index]);
//   let [lock,setLock] = useState(false);
//   let [score,setScore] = useState(0);
//   let [result,setResult] = useState(false);

//   let Option1 = useRef(null);
//   let Option2 = useRef(null);
//   let Option3 = useRef(null);
//   let Option4 = useRef(null);

//   let option_array = [Option1,Option2,Option3,Option4];

//   const checkAnswer = (e,ans) => {

//     if(lock === false){

//       if(question.ans===ans){
//         e.target.classList.add("correct");
//         setLock(true)
//         setScore(prev=>prev+1)
//       }
//       else{
//         e.target.classList.add("wrong");
//         setLock(true);
//         option_array[question.ans-1].current.classList.add("correct");
//       }
//     }
    
//   }
//   const Next = () =>{
//     if(lock===true){
//       if(index === data.length -1){
//         setResult(true);
//         return 0;
//       }
//       setIndex(index+1);
//       setQuestion(data[index+1]);
//       setLock(false);
//       option_array.map((option) => {
//         option.current.classList.remove("wrong");
//         option.current.classList.remove("correct");
//         return null;
//       })
//     }
//   }
//   const reset = () =>{
//     setIndex(0);
//     setQuestion(data[0]);
//     setScore(0);
//     setLock(false);
//     setResult(false);
//   }
//   return (
//     <div className='container'>
//       <h1>Quiz App</h1>
//       <hr />
//       {result?<></>:<>
//       <h2>{index+1}. {question.question} </h2>
//       <ul>
//         <li ref={Option1} onClick={(e) =>{checkAnswer(e,1)}}>{question.option1}</li>
//         <li ref={Option2} onClick={(e) =>{checkAnswer(e,2)}}>{question.option2}</li>
//         <li ref={Option3} onClick={(e) =>{checkAnswer(e,3)}}>{question.option3}</li>
//         <li ref={Option4} onClick={(e) =>{checkAnswer(e,4)}}>{question.option4}</li>
//       </ul>
//       <button onClick={Next}>Next</button>
//       <div className="index">{index+1} of {data.length} question</div>
//       </>}
//       {result?<>
//         <h2>Your Scored {score} out of {data.length}</h2>
//         <button onClick={reset}>Reset</button>
//       </>:<></>}
      
//     </div>
//   )
// }

// export default Quiz



import React, { useRef, useState, useEffect } from 'react';
import './Quiz.css';

const Quiz = () => {

  let [index, setIndex] = useState(0);
  let [question, setQuestion] = useState(null);
  let [questions, setQuestions] = useState([]);
  let [lock, setLock] = useState(false);
  let [score, setScore] = useState(0);
  let [result, setResult] = useState(false);

  // create 4 refs dynamically
  let option_array = Array(4).fill().map(() => useRef(null));

  // decode HTML entities
  const decodeHTML = (html) => {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
  };

  // Fetch API
  useEffect(() => {
    fetch("https://opentdb.com/api.php?amount=5&type=multiple")
      .then((res) => res.json())
      .then((data) => {
        const formatted = data.results.map((q) => {
          // decode and shuffle options
          const options = [
            ...q.incorrect_answers.map(a => decodeHTML(a)),
            decodeHTML(q.correct_answer)
          ].sort(() => Math.random() - 0.5);

          return {
            question: decodeHTML(q.question),
            options: options,
            ans: options.indexOf(decodeHTML(q.correct_answer)) + 1 // 1-based index
          };
        });

        setQuestions(formatted);
        setQuestion(formatted[0]);
      });
  }, []);

  const checkAnswer = (e, ans) => {
    if (!lock && question) {
      if (question.ans === ans) {
        e.target.classList.add("correct");
        setScore(prev => prev + 1);
      } else {
        e.target.classList.add("wrong");
        option_array[question.ans - 1].current.classList.add("correct");
      }
      setLock(true);
    }
  };

  const Next = () => {
    if (lock) {
      if (index === questions.length - 1) {
        setResult(true);
        return;
      }
      setIndex(index + 1);
      setQuestion(questions[index + 1]);
      setLock(false);
      option_array.forEach((opt) => {
        opt.current.classList.remove("wrong");
        opt.current.classList.remove("correct");
      });
    }
  };

  const reset = () => {
    setIndex(0);
    setQuestion(questions[0]);
    setScore(0);
    setLock(false);
    setResult(false);
  };

  if (!question) return <h2>Loading...</h2>;

  return (
    <div className='container'>
      <h1>Quiz App</h1>
      <hr />

      {!result ? (
        <>
          <h2>{index + 1}. {question.question}</h2>
          <ul>
            {question.options.map((opt, i) => (
              <li key={i} ref={option_array[i]} onClick={(e) => checkAnswer(e, i + 1)}>
                {opt}
              </li>
            ))}
          </ul>
          <button onClick={Next}>Next</button>
          <div className="index">{index + 1} of {questions.length} questions</div>
        </>
      ) : (
        <>
          <h2>You scored {score} out of {questions.length}</h2>
          <button onClick={reset}>Reset</button>
        </>
      )}
    </div>
  );
};

export default Quiz;
