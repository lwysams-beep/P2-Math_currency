import React, { useState, useEffect, useRef } from 'react';
import firebase from 'firebase/compat/app';
import 'firebase/compat/database';

// 初始化 Firebase (僅在未初始化時執行)
const firebaseConfig = {
  apiKey: 'AIzaSyBbgcvPQKfn9rOcZdR4Tqmv66PiBBUZ9mE',
  authDomain: 'p2math-currency.firebaseapp.com',
  databaseURL:
    'https://p2math-currency-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'p2math-currency',
  storageBucket: 'p2math-currency.firebasestorage.app',
  messagingSenderId: '512554848129',
  appId: '1:512554848129:web:6db32e4edab8efefe6e280',
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}
const db = firebase.database();

// 固定題庫數據
const FIXED_QUESTION_BANK = {
  basic: [
    {
      id: 1,
      zone: 'large',
      leftNote: 500,
      leftCount: 1,
      rightNote: 100,
      correctCount: 5,
      shownIncorrectCount: 4,
      prompt: '一張 $500 紙幣可兌換 4 張 $100 紙幣，這個兌換正確嗎？',
    },
    {
      id: 2,
      zone: 'small',
      leftNote: 100,
      leftCount: 1,
      rightNote: 20,
      correctCount: 5,
      shownIncorrectCount: 7,
      prompt: '一張 $100 紙幣可兌換 7 張 $20 紙幣，這個兌換正確嗎？',
    },
    {
      id: 3,
      zone: 'small',
      leftNote: 50,
      leftCount: 1,
      rightNote: 10,
      correctCount: 5,
      shownIncorrectCount: 5,
      prompt: '一張 $50 紙幣可兌換 5 張 $10 紙幣，這個兌換正確嗎？',
    },
    {
      id: 4,
      zone: 'large',
      leftNote: 1000,
      leftCount: 1,
      rightNote: 100,
      correctCount: 10,
      shownIncorrectCount: 8,
      prompt: '8 張 $100 紙幣可兌換 1 張 $1000 紙幣，這個兌換正確嗎？',
    },
    {
      id: 5,
      zone: 'small',
      leftNote: 20,
      leftCount: 1,
      rightNote: 10,
      correctCount: 2,
      shownIncorrectCount: 1,
      prompt: '一張 $20 紙幣可兌換 1 張 $10 紙幣，這個兌換正確嗎？',
    },
  ],
  mix: [
    {
      id: 6,
      zone: 'small',
      leftNote: 100,
      leftCount: 1,
      rightMix: [
        { note: 50, count: 1 },
        { note: 10, count: 5 },
      ],
      correct: true,
      prompt:
        '一張 $100 紙幣可兌換 1 張 $50 和 5 張 $10 紙幣，這個兌換正確嗎？',
    },
    {
      id: 7,
      zone: 'small',
      leftNote: 100,
      leftCount: 1,
      rightMix: [
        { note: 20, count: 3 },
        { note: 10, count: 4 },
      ],
      correct: true,
      prompt:
        '一張 $100 紙幣可兌換 3 張 $20 和 4 張 $10 紙幣，這個兌換正確嗎？',
    },
    {
      id: 8,
      zone: 'small',
      leftNote: 50,
      leftCount: 1,
      rightMix: [
        { note: 20, count: 2 },
        { note: 10, count: 1 },
      ],
      correct: true,
      prompt: '一張 $50 紙幣可兌換 2 張 $20 和 1 張 $10 紙幣，這個兌換正確嗎？',
    },
    {
      id: 9,
      zone: 'small',
      leftNote: 100,
      leftCount: 1,
      rightMix: [
        { note: 50, count: 1 },
        { note: 20, count: 2 },
        { note: 10, count: 1 },
      ],
      correct: true,
      prompt:
        '一張 $100 紙幣可兌換 1 張 $50、2 張 $20 和 1 張 $10 紙幣，這個兌換正確嗎？',
    },
  ],
  scenario: [
    {
      id: 'scen_2',
      title: '失靈的扭蛋機',
      img: 'image_1.png',
      leftNote: 20,
      leftCount: 1,
      rightNote: 10,
      correctCount: 2,
      prompt:
        '你在商場玩扭蛋，投入 2 個 $10 硬幣。機器不僅掉出了扭蛋，還退回了 1 張 $20 紙幣。這不正確，退回的 $20 紙幣相等於多少個 $10 硬幣？',
    },
    {
      id: 'scen_4',
      title: '操場上的無名金錢',
      img: 'image_3.png',
      leftNote: 50,
      leftCount: 1,
      rightNote: 10,
      correctCount: 5,
      prompt:
        '捡到一張 $50 紙幣，提議換成 5 張 $10，然後買零食分來吃。這不對，撿到的 HK$50 紙幣相等於多少張 HK$10 紙幣？',
    },
    {
      id: 'scen_8',
      title: '慈善籌款箱',
      img: 'image_6.png',
      leftNote: 100,
      leftCount: 1,
      rightNote: 50,
      correctCount: 2,
      prompt:
        '打算捐 $20，但只有 1 張 $100。老師讓你自己拿回 $80。如果你拿了 2 張 $50，那是多少錢呢？',
    },
    {
      id: 'scen_9',
      title: '兌換店的硬幣',
      img: 'image_7.png',
      leftNote: 100,
      leftCount: 1,
      rightNote: 10,
      correctCount: 10,
      prompt:
        '換成 $10 硬幣做活動。書記給了你一袋硬幣，你數了數發現有 11 個 $10。這是多少錢？換成 HK$10 硬幣後應該有多少個？',
    },
    {
      id: 'scen_10',
      title: '便利店增值錯誤',
      img: 'image_8.png',
      leftNote: 100,
      leftCount: 1,
      rightNote: 20,
      correctCount: 5,
      prompt:
        '用 5 張 $20 為八達通增值，收據顯示增值了 $200。這是多少錢？換成 HK$20 紙幣後應該有多少張？',
    },
  ],
};

export default function CurrencyDetective() {
  // --- 學生登入與導航 ---
  const [view, setView] = useState('login'); // 'login', 'game', 'finished', 'teacher'
  const [studentClass, setStudentClassState] = useState(null);
  const [studentId, setStudentId] = useState(''); // 班號下拉選單
  const [isTeacher, setIsTeacher] = useState(false);

  // --- 答題進度與狀態 ---
  const [questionNumber, setQuestionNumber] = useState(1);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [assignedScenario, setAssignedScenario] = useState(null);
  const [step, setStep] = useState(1); // 1 = 判斷, 2 = 修正, 3 = 完成
  const [stars, setStars] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // --- 題目內部控制 ---
  const [isCorrectInStep1, setIsCorrectInStep1] = useState(false);
  const [currentShownCount, setCurrentShownCount] = useState(0);
  const [currentCount, setCurrentCount] = useState(0);
  const [scenarioInput, setScenarioInput] = useState('');

  // --- Firebase 數據分析及時間記錄 ---
  const [firstAttemptCorrects, setFirstAttemptCorrects] = useState([]);
  const [currentQuestionAttempts, setCurrentQuestionAttempts] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [startTime, setStartTime] = useState(0);
  const [endTime, setEndTime] = useState(0);

  // --- 教師管理與投影狀態 ---
  const [teacherSubView, setTeacherSubView] = useState('leaderboard');
  const [leaderboardData, setLeaderboardData] = useState([]);

  // --- Canvas 引用與音效控制 ---
  const canvasRef = useRef(null);
  const audioCtxRef = useRef(null);
  const [shakeCard, setShakeCard] = useState(false);
  const [feedback, setFeedback] = useState({
    show: false,
    type: '',
    title: '',
    detail: '',
    showNext: false,
  });

  // 預載入第10題情境
  useEffect(() => {
    const randomScen =
      FIXED_QUESTION_BANK.scenario[
        Math.floor(Math.random() * FIXED_QUESTION_BANK.scenario.length)
      ];
    setAssignedScenario(randomScen);
  }, []);

  // --- 音效播放 ---
  const playTone = (type) => {
    if (!soundEnabled) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext ||
          window.webkitAudioContext)();
      }
      const audioCtx = audioCtxRef.current;
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      const now = audioCtx.currentTime;

      if (type === 'click') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(680, now + 0.08);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.09);
      } else if (type === 'step') {
        [523.25, 659.25].forEach((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.1);
          gain.gain.setValueAtTime(0.12, now + idx * 0.1);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.18);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + idx * 0.1);
          osc.stop(now + idx * 0.1 + 0.18);
        });
      } else if (type === 'success') {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.09);
          gain.gain.setValueAtTime(0.14, now + idx * 0.09);
          gain.gain.exponentialRampToValueAtTime(
            0.001,
            now + idx * 0.09 + 0.28
          );
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + idx * 0.09);
          osc.stop(now + idx * 0.09 + 0.28);
        });
      } else if (type === 'tryAgain') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.linearRampToValueAtTime(240, now + 0.22);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.24);
      }
    } catch (e) {
      console.log('音效播放出錯', e);
    }
  };

  // --- Canvas 彩帶慶祝特效 ---
  const launchConfetti = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#f59e0b', '#10b981', '#3b82f6', '#f43f5e'];
    const particles = Array.from({ length: 65 }, () => ({
      x: Math.random() * canvas.width,
      y: -20,
      size: 6 + Math.random() * 7,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 5,
      vy: 3 + Math.random() * 5,
    }));
    let frame = 0;
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size * 0.6);
      });
      frame++;
      if (frame < 90) {
        requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    animate();
  };

  // --- 學生登入與題目載入流程 ---
  const handleStartGame = () => {
    if (!studentClass || !studentId || studentId < 1 || studentId > 25) {
      alert('請先選擇班別（2A-2D）並選擇正確班號（1-25）！');
      playTone('tryAgain');
      return;
    }
    playTone('click');
    setQuestionNumber(1);
    setStars(0);
    setTotalAttempts(0);
    setFirstAttemptCorrects([]);
    setStartTime(Date.now());
    setView('game');
  };

  useEffect(() => {
    if (view === 'game') {
      loadQuestion();
    }
  }, [questionNumber, view]);

  const loadQuestion = () => {
    setStep(1);
    setCurrentQuestionAttempts(0);
    setScenarioInput('');
    setFeedback({
      show: false,
      type: '',
      title: '',
      detail: '',
      showNext: false,
    });

    let q = null;
    if (questionNumber <= 5) {
      q = FIXED_QUESTION_BANK.basic[questionNumber - 1];
      const shownCount =
        Math.random() < 0.3 ? q.correctCount : q.shownIncorrectCount;
      setIsCorrectInStep1(shownCount === q.correctCount);
      setCurrentShownCount(shownCount);
      setCurrentCount(shownCount);
    } else if (questionNumber <= 9) {
      q = FIXED_QUESTION_BANK.mix[questionNumber - 6];
      setIsCorrectInStep1(q.correct);
    } else if (questionNumber === 10) {
      q = assignedScenario;
      setIsCorrectInStep1(false);
    }
    setCurrentQuestion(q);
  };

  // --- 答題核心與 Firebase 實時寫入 ---
  const logDataToFirebase = (currentStep, updatedStars) => {
    if (!studentClass || !studentId) return;
    const studentPath = `students_data/${studentClass}/${studentId}`;
    const totalTime = Math.round((Date.now() - startTime) / 1000);

    const dataToUpdate = {
      student_info: {
        class: studentClass,
        student_id: studentId,
        finished_at: firebase.database.ServerValue.TIMESTAMP,
      },
      progress: {
        current_question: questionNumber,
        total_attempts: totalAttempts + 1,
        total_stars: updatedStars,
        total_time_sec: totalTime,
        first_attempt_corrects: firstAttemptCorrects,
      },
    };

    db.ref(studentPath)
      .update(dataToUpdate)
      .then(() => console.log('Firebase 實時紀錄成功！'))
      .catch((error) => console.error('Firebase 記錄失敗', error));
  };

  const handleStep1Choice = (userSaysCorrect) => {
    playTone('click');
    const newAttempts = currentQuestionAttempts + 1;
    setCurrentQuestionAttempts(newAttempts);
    setTotalAttempts((prev) => prev + 1);

    if (newAttempts === 1) {
      const isFirstAttemptRight = userSaysCorrect === isCorrectInStep1;
      setFirstAttemptCorrects((prev) => [...prev, isFirstAttemptRight]);
    }

    if (userSaysCorrect === isCorrectInStep1) {
      if (isCorrectInStep1) {
        completeQuestionSuccess();
      } else {
        playTone('step');
        setStep(2);
      }
    } else {
      playTone('tryAgain');
      setShakeCard(true);
      setTimeout(() => setShakeCard(false), 500);
      setFeedback({
        show: true,
        type: 'warning',
        title: '差一點點！繼續加油！💪',
        detail: `再想一想，這樣換算的金額剛好相等嗎？`,
        showNext: false,
      });
    }
  };

  const adjustNoteCount = (delta) => {
    playTone('click');
    setCurrentCount((prev) => Math.max(1, prev + delta));
  };

  const verifyStep2Answer = () => {
    playTone('click');
    setTotalAttempts((prev) => prev + 1);
    const q = currentQuestion;
    let userAns = questionNumber <= 5 ? currentCount : parseInt(scenarioInput);

    if (userAns === q.correctCount) {
      completeQuestionSuccess();
    } else {
      playTone('tryAgain');
      setShakeCard(true);
      setTimeout(() => setShakeCard(false), 500);
      setFeedback({
        show: true,
        type: 'warning',
        title: '填寫錯誤！',
        detail: `再仔細點算與想一想，應該兌換成幾張才相等呢？`,
        showNext: false,
      });
    }
  };

  const completeQuestionSuccess = () => {
    playTone('success');
    setStep(3);
    const updatedStars = stars + 1;
    setStars(updatedStars);

    let detail = ``;
    if (questionNumber <= 5) {
      detail = `${currentQuestion.correctCount} 張 $${currentQuestion.rightNote} 紙幣加起來剛好等於原本的金額，這個兌換非常完美！`;
    } else if (questionNumber <= 9) {
      detail = `沒錯！這組混合紙幣兌換剛好相等，你做得很好！`;
    } else if (questionNumber === 10) {
      detail = `太棒了！你的誠實守法表現，比起答對數學題更難能可貴！（價值教育：守法自律）`;
      launchConfetti();
    }

    logDataToFirebase(3, updatedStars);

    setFeedback({
      show: true,
      type: 'success',
      title: '🎉 恭喜完全答對！',
      detail: detail,
      showNext: true,
    });
  };

  const nextQuestion = () => {
    playTone('click');
    if (questionNumber < 10) {
      setQuestionNumber((prev) => prev + 1);
    } else {
      setView('finished');
    }
  };

  // --- 教師後台：加載積分榜與刪除全校數據 ---
  const fetchLeaderboard = () => {
    db.ref('students_data')
      .once('value')
      .then((snapshot) => {
        const allData = snapshot.val();
        if (!allData) {
          setLeaderboardData([]);
          return;
        }
        let list = [];
        Object.keys(allData).forEach((className) => {
          Object.keys(allData[className]).forEach((studentId) => {
            const studentData = allData[className][studentId];
            if (
              studentData.progress &&
              studentData.progress.total_time_sec > 0
            ) {
              list.push({
                class: className,
                studentId: studentId,
                totalAttempts: studentData.progress.total_attempts,
                totalTimeSec: studentData.progress.total_time_sec,
                stars: studentData.progress.total_stars,
                finishedAt: studentData.student_info.finished_at,
              });
            }
          });
        });

        // 排序：次數少 -> 時間短 -> 星星多
        list.sort((a, b) => {
          if (a.totalAttempts !== b.totalAttempts)
            return a.totalAttempts - b.totalAttempts;
          if (a.totalTimeSec !== b.totalTimeSec)
            return a.totalTimeSec - b.totalTimeSec;
          return b.stars - a.stars;
        });
        setLeaderboardData(list);
      })
      .catch((err) => console.error('Firebase 讀取失敗', err));
  };

  useEffect(() => {
    if (view === 'teacher' && teacherSubView === 'leaderboard') {
      fetchLeaderboard();
    }
  }, [view, teacherSubView]);

  const confirmClearAllData = () => {
    const password = prompt(
      "⚠️ 警告：這將永久刪除全校所有學生的答題記錄！\n請輸入確認密碼 'clear'：",
      ''
    );
    if (password === 'clear') {
      db.ref('students_data')
        .remove()
        .then(() => {
          alert('✅ 已成功清除全校所有學生作答記錄！');
          playTone('success');
          fetchLeaderboard();
        })
        .catch(() => alert('❌ 清除失敗，請檢查網路！'));
    } else if (password !== null) {
      alert('❌ 密碼錯誤，操作取消！');
    }
  };

  // 渲染紙幣輔助組件
  const renderNoteCard = (
    denomination,
    isLarge = false,
    index = 0,
    totalLeft = 1
  ) => {
    const sizeClasses = isLarge
      ? totalLeft > 1
        ? 'w-full max-w-[120px] h-24 p-2'
        : 'w-full max-w-[220px] h-32 p-4'
      : 'w-full max-w-[150px] h-20 p-2.5';
    const valueSize = isLarge
      ? totalLeft > 1
        ? 'text-xl'
        : 'text-3xl'
      : 'text-xl';
    return (
      <div
        key={`${denomination}-${index}`}
        className={`hk-note note-${denomination} ${sizeClasses} animate-pop-in flex flex-col justify-between select-none mx-auto`}
      >
        <div className="flex items-center justify-between text-[10px] font-bold opacity-90">
          <span>香港紙幣</span>
          <span className="bg-white/20 px-1.5 py-0.5 rounded text-[10px]">
            HKD
          </span>
        </div>
        <div className="my-auto text-center">
          <span
            className="font-number font-black tracking-tight drop-shadow-sm"
            style={{ fontSize: isLarge ? '1.875rem' : '1.25rem' }}
          >
            ${denomination}
          </span>
        </div>
        <div className="flex items-center justify-between text-[10px] font-bold opacity-85">
          <span>{denomination} 元</span>
          <span>#{index + 1}</span>
        </div>
        <div className="hk-note-watermark font-number">{denomination}</div>
      </div>
    );
  };

  return (
    <div
      className="text-slate-800 pb-10 min-h-screen font-sans"
      style={{
        background:
          'linear-gradient(135deg, #fffbeb 0%, #fef3c7 45%, #e0f2fe 100%)',
      }}
    >
      {/* 嵌入原版最精美的 CSS 配置（包含完美修復 3D 立體按鈕、班級選擇、下拉選單等外觀） */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .font-number { font-family: 'Fredoka', 'Noto Sans TC', sans-serif; }
        .hk-note { position: relative; border-radius: 14px; box-shadow: 0 6px 0 rgba(0, 0, 0, 0.16), 0 10px 18px rgba(0, 0, 0, 0.12); transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.2s ease; overflow: hidden; }
        .hk-note::before { content: ''; position: absolute; inset: 5px; border: 2px dashed rgba(255, 255, 255, 0.55); border-radius: 10px; pointer-events: none; }
        .hk-note-watermark { position: absolute; right: -12px; bottom: -14px; font-size: 4.5rem; font-weight: 900; opacity: 0.16; pointer-events: none; line-height: 1; }
        
        .note-10 { background: linear-gradient(135deg, #a855f7 0%, #7e22ce 100%); color: #ffffff; border: 2px solid #f3e8ff; }
        .note-20 { background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); color: #ffffff; border: 2px solid #dbeafe; }
        .note-50 { background: linear-gradient(135deg, #10b981 0%, #047857 100%); color: #ffffff; border: 2px solid #d1fae5; }
        .note-100 { background: linear-gradient(135deg, #f43f5e 0%, #be123c 100%); color: #ffffff; border: 2px solid #ffe4e6; }
        .note-500 { background: linear-gradient(135deg, #b45309 0%, #78350f 100%); color: #fef3c7; border: 2px solid #fde68a; }
        .note-1000 { background: linear-gradient(135deg, #f59e0b 0%, #d97706 55%, #b45309 100%); color: #ffffff; border: 2px solid #fef08a; text-shadow: 0 1px 2px rgba(120, 53, 15, 0.35); }
        
        @keyframes popIn { 0% { opacity: 0; transform: scale(0.65) translateY(12px); } 75% { transform: scale(1.06) translateY(-2px); } 100% { opacity: 1; transform: scale(1) translateY(0); } }
        .animate-pop-in { animation: popIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
        @keyframes gentleShake { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-8px); } 40% { transform: translateX(8px); } 60% { transform: translateX(-6px); } 80% { transform: translateX(6px); } }
        .animate-shake { animation: gentleShake 0.45s ease-in-out; }
        @keyframes floatBot { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-5px); } }
        .animate-float { animation: floatBot 2.6s ease-in-out infinite; }
        
        /* 3D 按鈕樣式 */
        .btn-3d { 
          position: relative;
          transition: transform 0.1s ease, box-shadow 0.1s ease; 
          cursor: pointer;
          border: none;
        }
        .btn-3d:active:not(:disabled) { 
          transform: translateY(4px); 
          box-shadow: 0 1px 0 rgba(0, 0, 0, 0.2) !important; 
        }

        /* 班級選擇按鈕與下拉選單的特殊樣式 */
        .custom-select {
          appearance: none;
          background-image: url("data:image/svg+xml;utf8,<svg fill='%23475569' height='24' viewBox='0 0 24 24' width='24' xmlns='http://www.w3.org/2000/svg'><path d='M7 10l5 5 5-5z'/><path d='M0 0h24v24H0z' fill='none'/></svg>");
          background-repeat: no-repeat;
          background-position: right 1rem center;
          background-size: 1.5em;
        }
      `,
        }}
      />

      <canvas ref={canvasRef} id="confetti-canvas"></canvas>

      <div className="max-w-5xl mx-auto px-3 sm:px-6 pt-4 sm:pt-6">
        {/* Top Header */}
        <header className="bg-white/95 backdrop-blur rounded-3xl shadow-md border-2 border-amber-200 p-3 flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-2xl animate-float">
              🕵️‍♂️
            </div>
            <h1
              className="text-lg sm:text-2xl font-black tracking-tight"
              style={{ fontFamily: 'Noto Sans TC', fontWeight: 900 }}
            >
              AI 貨幣換算小偵探 v2.0
            </h1>
          </div>
          <div className="flex items-center gap-2.5 ml-auto">
            <button
              onClick={() => {
                setSoundEnabled(!soundEnabled);
                playTone('click');
              }}
              className="px-4 py-2 rounded-xl bg-amber-50 border-2 border-amber-200 text-sm font-black flex items-center gap-1.5 transition-all shadow-[0_3px_0_#fde68a] hover:bg-amber-100 active:translate-y-0.5 active:shadow-[0_1px_0_#fde68a] cursor-pointer"
            >
              <span>{soundEnabled ? '🔊 音效開' : '🔇 音效關'}</span>
            </button>
            <button
              onClick={() => {
                const password = prompt('請輸入教師平台登入密碼：', '');
                if (password === '26754411') {
                  setView('teacher');
                } else if (password !== null) {
                  alert('密碼錯誤，無法進入教師後台！');
                }
              }}
              className="px-4 py-2 rounded-xl bg-slate-100 border-2 border-slate-200 text-sm font-black flex items-center gap-1.5 transition-all shadow-[0_3px_0_#cbd5e1] hover:bg-slate-200 active:translate-y-0.5 active:shadow-[0_1px_0_#cbd5e1] cursor-pointer"
            >
              <span>⚙️ 教師後台</span>
            </button>
          </div>
        </header>

        {/* ========================================== */}
        {/* 1. 學生登入首頁 */}
        {/* ========================================== */}
        {view === 'login' && (
          <main className="bg-white rounded-3xl shadow-xl border-2 border-amber-100 p-8 text-center animate-pop-in">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-5xl animate-float mx-auto mb-6">
              🕵️‍♂️
            </div>
            <h2
              className="text-3xl font-black text-amber-900 mb-2"
              style={{ fontFamily: 'Noto Sans TC', fontWeight: 900 }}
            >
              我是找換小偵探！
            </h2>
            <p className="text-slate-600 font-bold mb-8">
              請選擇你的班別和班號，挑戰固定 10 題港幣換算謎題！
            </p>

            <div className="max-w-md mx-auto flex flex-col gap-5 mb-10">
              {/* 班別選擇 (對齊精美原版) */}
              <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-4">
                <p className="text-xs font-black text-sky-800 bg-sky-100 px-3 py-1.5 rounded-md mb-3 inline-block">
                  第一步：選擇班別
                </p>
                <div className="grid grid-cols-4 gap-3">
                  {['2A', '2B', '2C', '2D'].map((cls) => (
                    <button
                      key={cls}
                      onClick={() => {
                        setStudentClassState(cls);
                        playTone('click');
                      }}
                      className={`h-14 rounded-xl border-2 font-number text-2xl font-black transition-all cursor-pointer ${
                        studentClass === cls
                          ? 'border-4 border-sky-500 bg-sky-50 text-sky-800 shadow-[0_4px_0_#bae6fd]'
                          : 'border-slate-300 bg-white text-slate-700 hover:border-sky-400 shadow-[0_4px_0_#e2e8f0]'
                      }`}
                    >
                      {cls}
                    </button>
                  ))}
                </div>
              </div>

              {/* 班號選擇 (對齊精美原版，超好看下拉選單) */}
              <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-4">
                <p className="text-xs font-black text-sky-800 bg-sky-100 px-3 py-1.5 rounded-md mb-3 inline-block">
                  第二步：選擇班號 (1-25)
                </p>
                <div className="relative">
                  <select
                    value={studentId}
                    onChange={(e) => {
                      setStudentId(e.target.value);
                      playTone('click');
                    }}
                    className="custom-select font-number text-center text-2xl font-black w-full h-16 rounded-xl border-2 border-slate-300 shadow-[0_4px_0_#e2e8f0] bg-white cursor-pointer px-4 outline-none text-slate-700"
                  >
                    <option value="" disabled>
                      -- 請選擇班號 --
                    </option>
                    {Array.from({ length: 25 }, (_, i) => i + 1).map((num) => (
                      <option key={num} value={num}>
                        {num} 號
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* 開始挑戰 3D 按鈕 */}
            <button
              onClick={handleStartGame}
              className="btn-3d w-full sm:w-64 py-4 px-8 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xl shadow-[0_5px_0_#047857]"
            >
              開始挑戰 ⭐
            </button>
          </main>
        )}

        {/* ========================================== */}
        {/* 2. 學生答題頁面 */}
        {/* ========================================== */}
        {view === 'game' && currentQuestion && (
          <main className="animate-pop-in">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2 bg-white/85 px-3.5 py-2 rounded-2xl border border-slate-200 shadow-sm">
                <span className="bg-amber-500 text-white text-xs sm:text-sm font-black px-3 py-1 rounded-xl">
                  第 {questionNumber} 題
                </span>
                <span className="bg-sky-100 text-sky-800 text-xs font-bold px-2.5 py-1 rounded-lg border border-sky-200">
                  {questionNumber <= 5
                    ? currentQuestion.zone === 'large'
                      ? '🏦 大額互換區'
                      : '📘 小額兌換區'
                    : questionNumber <= 9
                    ? '📘 小額兌換區 (混合)'
                    : '👮‍♂️ 價值教育：守法'}
                </span>
                <span className="hidden sm:inline text-xs sm:text-sm font-bold text-slate-600">
                  {step === 1
                    ? '第一步：火眼金睛（判斷對錯）'
                    : step === 2
                    ? '第二步：小小找換店（動手修正）'
                    : '完成！成功解開兌換謎題'}
                </span>
              </div>
              <div className="bg-amber-50 border-2 border-amber-300 px-3.5 py-1.5 rounded-2xl flex items-center gap-1.5 shadow-sm">
                <span className="text-xl sm:text-2xl">⭐</span>
                <div className="leading-tight text-left">
                  <div className="text-[10px] text-amber-700 font-bold">
                    星星獎勵
                  </div>
                  <div className="font-number text-base sm:text-lg font-black text-amber-600">
                    {stars}
                  </div>
                </div>
              </div>
            </div>

            <div
              className={`bg-white rounded-3xl shadow-xl border-2 border-slate-200/80 p-4 sm:p-7 transition-all ${
                shakeCard ? 'animate-shake' : ''
              }`}
            >
              <div className="bg-gradient-to-r from-sky-50 to-indigo-50 border-2 border-sky-200 rounded-2xl p-3.5 sm:p-4 mb-6 flex items-start gap-3 sm:gap-4 text-left">
                <div className="w-11 h-11 rounded-2xl bg-sky-500 text-white flex items-center justify-center text-2xl shrink-0">
                  🤖
                </div>
                <div className="flex-1">
                  <span className="text-xs font-black uppercase tracking-wider text-sky-700 bg-sky-200/70 px-2 py-0.5 rounded-md">
                    AI 數學老師提問
                  </span>
                  <p className="text-base sm:text-xl font-bold text-slate-800 leading-snug mt-1">
                    {currentQuestion.prompt}
                  </p>
                </div>
              </div>

              {/* 貨幣顯示區 (第 1 - 9 題) */}
              {questionNumber <= 9 && (
                <div className="grid grid-cols-1 lg:grid-cols-11 gap-4 sm:gap-6 items-stretch mb-6">
                  {/* 左側：原本金額 */}
                  <div className="lg:col-span-4 bg-amber-50/70 border-2 border-amber-200 rounded-3xl p-4 flex flex-col items-center justify-between">
                    <div className="w-full flex items-center justify-between mb-3">
                      <span className="text-xs font-black text-amber-800 bg-amber-200/80 px-3 py-1 rounded-full">
                        原本的紙幣
                      </span>
                      <span className="font-number text-lg font-black text-amber-900">
                        ${currentQuestion.leftNote * currentQuestion.leftCount}
                      </span>
                    </div>
                    <div className="my-auto py-2 flex items-center justify-center w-full gap-2">
                      {Array.from({ length: currentQuestion.leftCount }).map(
                        (_, i) =>
                          renderNoteCard(
                            currentQuestion.leftNote,
                            true,
                            i,
                            currentQuestion.leftCount
                          )
                      )}
                    </div>
                  </div>

                  {/* 中央符號 */}
                  <div className="lg:col-span-1 flex items-center justify-center py-1">
                    <div
                      className={`w-12 h-12 rounded-full border-2 flex items-center justify-center text-xl font-black shadow-inner transition-all ${
                        step === 3
                          ? 'bg-emerald-500 border-emerald-600 text-white shadow-md'
                          : 'bg-slate-100 border-slate-300 text-slate-600'
                      }`}
                    >
                      {step === 3 ? '=' : '⇄'}
                    </div>
                  </div>

                  {/* 右側：兌換目標 */}
                  <div className="lg:col-span-6 bg-emerald-50/60 border-2 border-emerald-200 rounded-3xl p-4 flex flex-col justify-between">
                    <div className="w-full flex items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-black text-emerald-800 bg-emerald-200/80 px-3 py-1 rounded-full">
                        兌換成紙幣 (
                        {questionNumber <= 5
                          ? currentCount
                          : currentQuestion.rightMix.reduce(
                              (acc, c) => acc + c.count,
                              0
                            )}{' '}
                        張)
                      </span>
                      {step === 3 && (
                        <div className="bg-white border border-emerald-300 px-3 py-1 rounded-full shadow-sm">
                          <span className="text-xs font-bold text-slate-600">
                            目前總額：
                          </span>
                          <span className="font-number text-base font-black text-emerald-700">
                            $
                            {questionNumber <= 5
                              ? currentCount * currentQuestion.rightNote
                              : currentQuestion.leftNote}
                          </span>
                        </div>
                      )}
                    </div>
                    {/* 橫向紙幣容器 */}
                    <div className="flex flex-wrap justify-center items-center gap-3 my-auto py-2 min-h-[150px] w-full">
                      {questionNumber <= 5
                        ? Array.from({ length: currentCount }).map((_, i) =>
                            renderNoteCard(currentQuestion.rightNote, false, i)
                          )
                        : currentQuestion.rightMix.flatMap((mixItem, i) =>
                            Array.from({ length: mixItem.count }).map((_, j) =>
                              renderNoteCard(mixItem.note, false, i + j)
                            )
                          )}
                    </div>
                  </div>
                </div>
              )}

              {/* 圖文情境區 (第 10 題) */}
              {questionNumber === 10 && (
                <div className="flex flex-col items-center gap-4 mb-6 animate-pop-in">
                  <div className="text-7xl">👮‍♂️</div>
                  <p className="text-base font-medium text-slate-700 max-w-2xl text-center bg-slate-50 p-4 rounded-xl border border-slate-200">
                    {currentQuestion.prompt}
                  </p>
                </div>
              )}

              {/* 控制版面一：第一步 (判斷對錯) */}
              {step === 1 && (
                <div className="bg-slate-50 border-2 border-slate-200/80 rounded-2xl p-4 sm:p-5 text-center">
                  <p className="text-base sm:text-lg font-black text-slate-700 mb-4">
                    請判斷這個兌換是否「正確」？
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6">
                    <button
                      onClick={() => handleStep1Choice(true)}
                      className="btn-3d w-full sm:w-56 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-lg shadow-[0_5px_0_#047857]"
                    >
                      ✅ 正確
                    </button>
                    <button
                      onClick={() => handleStep1Choice(false)}
                      className="btn-3d w-full sm:w-56 py-3.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-black text-lg shadow-[0_5px_0_#be123c]"
                    >
                      ❌ 不正確
                    </button>
                  </div>
                </div>
              )}

              {/* 控制版面二：第二步 (修正張數) */}
              {step === 2 && (
                <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 text-center animate-pop-in">
                  <p className="text-base sm:text-lg font-black text-slate-800 mb-4">
                    {questionNumber <= 5
                      ? '不正確！請修正張數！'
                      : '不正確！退回那張錢是不對的。請問應該退回多少張才對？'}
                  </p>
                  {questionNumber <= 5 ? (
                    <div className="flex flex-wrap items-center justify-center gap-3 mb-4">
                      <button
                        onClick={() => adjustNoteCount(-1)}
                        className="btn-3d px-4 h-14 rounded-2xl bg-rose-500 text-white shadow-[0_5px_0_#be123c] font-black"
                      >
                        ➖ 減少
                      </button>
                      <div className="bg-white border-2 border-amber-300 px-5 py-2.5 rounded-2xl shadow-inner">
                        <div className="font-number text-2xl font-black text-slate-800">
                          {currentCount}{' '}
                          <span className="text-base font-bold text-slate-600">
                            張
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => adjustNoteCount(1)}
                        className="btn-3d px-4 h-14 rounded-2xl bg-sky-500 text-white shadow-[0_5px_0_#0369a1] font-black"
                      >
                        ➕ 增加
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2 mb-4">
                      <input
                        type="number"
                        value={scenarioInput}
                        onChange={(e) => setScenarioInput(e.target.value)}
                        placeholder="填寫張數"
                        className="font-number text-center text-3xl font-black w-36 h-14 rounded-xl border-2 border-amber-300 shadow-inner"
                      />
                    </div>
                  )}
                  <button
                    onClick={verifyStep2Answer}
                    className="btn-3d w-full sm:w-64 py-3.5 px-6 rounded-2xl bg-emerald-500 text-white font-black text-lg shadow-[0_5px_0_#047857]"
                  >
                    確認兌換
                  </button>
                </div>
              )}

              {/* 底部 Feedback Banner */}
              {feedback.show && (
                <div
                  className={`mt-5 rounded-2xl p-4 border-2 animate-pop-in flex flex-col sm:flex-row items-center gap-3 text-left ${
                    feedback.type === 'success'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-amber-50 border-amber-300 text-amber-900'
                  }`}
                >
                  <div className="text-3xl">
                    {feedback.type === 'success' ? '🌟' : '💡'}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-black mb-1">
                      {feedback.title}
                    </h3>
                    <p className="text-sm font-medium leading-relaxed">
                      {feedback.detail}
                    </p>
                  </div>
                  {feedback.showNext && (
                    <button
                      onClick={nextQuestion}
                      className="btn-3d ml-auto py-3 px-6 rounded-2xl bg-amber-500 text-white font-black text-base shadow-[0_4px_0_#b45309] whitespace-nowrap"
                    >
                      下一題 ➡️
                    </button>
                  )}
                </div>
              )}
            </div>
          </main>
        )}

        {/* ========================================== */}
        {/* 3. 學生完成挑戰頁面 */}
        {/* ========================================== */}
        {view === 'finished' && (
          <main className="bg-white rounded-3xl shadow-xl border-2 border-slate-200/80 p-8 text-center animate-pop-in">
            <div className="w-24 h-24 rounded-full bg-emerald-500 text-white flex items-center justify-center text-5xl mx-auto mb-6 shadow-lg">
              ✅
            </div>
            <h2 className="text-4xl font-black text-emerald-900 mb-2">
              太棒了，找換小專家！
            </h2>
            <p className="text-slate-600 font-medium mb-10">
              你已經成功完成了所有 10 道貨幣換算謎題！
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-12">
              <div className="bg-amber-50 border-2 border-amber-300 p-6 rounded-3xl w-48 shadow-sm">
                <div className="text-5xl mb-2">⭐</div>
                <div className="text-xs font-bold text-amber-700">
                  總星星獎勵
                </div>
                <div className="font-number text-5xl font-black text-amber-600">
                  {stars}
                </div>
              </div>
              <div className="bg-sky-50 border-2 border-sky-300 p-6 rounded-3xl w-48 shadow-sm">
                <div className="text-5xl mb-2">⏱️</div>
                <div className="text-xs font-bold text-sky-700">總完成時間</div>
                <div className="font-number text-5xl font-black text-sky-600">
                  {Math.round((endTime - startTime) / 1000)}
                  <span className="text-2xl">秒</span>
                </div>
              </div>
              <div className="bg-orange-50 border-2 border-orange-300 p-6 rounded-3xl w-48 shadow-sm">
                <div className="text-5xl mb-2">🔥</div>
                <div className="text-xs font-bold text-orange-700">
                  總作答次數
                </div>
                <div className="font-number text-5xl font-black text-orange-600">
                  {totalAttempts}
                </div>
              </div>
            </div>

            <button
              onClick={() => setView('login')}
              className="btn-3d w-full sm:w-64 py-4 px-8 rounded-2xl bg-slate-500 hover:bg-slate-600 text-white font-black text-xl shadow-[0_5px_0_#475569]"
            >
              返回首頁 ⬅️
            </button>
          </main>
        )}

        {/* ========================================== */}
        {/* 4. 教師管理後台面板 */}
        {/* ========================================== */}
        {view === 'teacher' && (
          <main className="bg-white rounded-3xl shadow-xl border-2 border-slate-200 p-6 sm:p-8 text-left animate-pop-in">
            <header className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-4 border-b border-slate-200">
              <h2 className="text-3xl font-black text-slate-800">
                🕵️‍♂️ 教師管理及實時後台
              </h2>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setTeacherSubView('leaderboard')}
                  className={`px-4 py-2.5 rounded-xl font-bold border flex items-center gap-1.5 transition-all ${
                    teacherSubView === 'leaderboard'
                      ? 'bg-orange-500 text-white border-orange-600 shadow-md'
                      : 'bg-orange-100 text-orange-800 border-orange-200'
                  }`}
                >
                  <span>🔥</span> 實時積分榜
                </button>
                <button
                  onClick={() => setTeacherSubView('discussion')}
                  className={`px-4 py-2.5 rounded-xl font-bold border flex items-center gap-1.5 transition-all ${
                    teacherSubView === 'discussion'
                      ? 'bg-sky-500 text-white border-sky-600 shadow-md'
                      : 'bg-sky-100 text-sky-800 border-sky-200'
                  }`}
                >
                  <span>📺</span> 投影討論 Mode
                </button>
                <button
                  onClick={confirmClearAllData}
                  className="px-4 py-2.5 rounded-xl bg-rose-100 text-rose-800 font-bold border border-rose-200 flex items-center gap-1.5 transition"
                >
                  <span>🗑️</span> 清除全校記錄
                </button>
                <button
                  onClick={() => setView('login')}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-200 font-bold hover:bg-slate-200 transition"
                >
                  ⬅️ 返回首頁
                </button>
              </div>
            </header>

            {/* 教師後台子視圖一：實時積分榜 */}
            {teacherSubView === 'leaderboard' && (
              <section className="animate-pop-in">
                <p className="text-base font-black text-slate-700 bg-slate-100 px-4 py-1.5 rounded-lg mb-4 inline-block">
                  🔥 實時積分榜 (依作答次數 + 時間最少排名)
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {leaderboardData.length > 0 ? (
                    leaderboardData.map((student, index) => (
                      <div
                        key={index}
                        className={`border-2 rounded-2xl p-4 flex items-center gap-4 transition-all bg-white border-slate-200 text-slate-700 shadow-sm`}
                      >
                        <div className="font-number text-3xl font-black w-14 text-center">
                          {index === 0
                            ? '🥇'
                            : index === 1
                            ? '🥈'
                            : index === 2
                            ? '🥉'
                            : `#${index + 1}`}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-number text-xl font-black text-slate-900">
                              {student.class}
                            </span>
                            <span className="text-sm font-medium text-slate-500">
                              班號
                            </span>
                            <span className="font-number text-xl font-black text-slate-900">
                              {student.studentId}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
                            <span>⭐ {student.stars}</span>
                            <span>🔥 {student.totalAttempts} 次</span>
                            <span>⏱️ {student.totalTimeSec} 秒</span>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="col-span-full text-center text-slate-500 font-medium py-10 bg-slate-50 rounded-xl border border-slate-200">
                      目前暫無學生完成挑戰。
                    </p>
                  )}
                </div>
              </section>
            )}

            {/* 教師後台子視圖二：投影討論 */}
            {teacherSubView === 'discussion' && (
              <section className="animate-pop-in">
                <p className="text-base font-black text-slate-700 bg-slate-100 px-4 py-1.5 rounded-lg mb-4 inline-block">
                  📺 投影討論 Mode (大電視預覽題目)
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {FIXED_QUESTION_BANK.basic.map((q) => (
                    <div
                      key={q.id}
                      className="bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-sm"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="bg-amber-500 text-white text-xs font-black px-3 py-1 rounded-xl">
                          第 {q.id} 題
                        </span>
                        <span className="text-xs font-bold text-sky-800 bg-sky-100 px-3 py-1 rounded-md">
                          基本單一兌換
                        </span>
                      </div>
                      <p className="text-lg font-bold text-slate-800 leading-snug mb-3">
                        偵探提問：{q.prompt}
                      </p>
                      <div className="flex items-center justify-center gap-2 bg-slate-50 p-4 rounded-xl">
                        <span className="font-number text-base font-black text-rose-600">
                          ${q.leftNote * q.leftCount}
                        </span>
                        <span className="font-black text-lg text-slate-500">
                          ⇄
                        </span>
                        <span className="font-number text-base font-black text-emerald-700">
                          {q.correctCount}張 ${q.rightNote}
                        </span>
                      </div>
                    </div>
                  ))}
                  {FIXED_QUESTION_BANK.mix.map((q) => (
                    <div
                      key={q.id}
                      className="bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-sm"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="bg-amber-500 text-white text-xs font-black px-3 py-1 rounded-xl">
                          第 {q.id} 題
                        </span>
                        <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-md">
                          混合兌換
                        </span>
                      </div>
                      <p className="text-lg font-bold text-slate-800 leading-snug mb-3">
                        偵探提問：{q.prompt}
                      </p>
                      <div className="flex items-center justify-center gap-2 bg-slate-50 p-4 rounded-xl">
                        <span className="font-number text-base font-black text-rose-600">
                          ${q.leftNote * q.leftCount}
                        </span>
                        <span className="font-black text-lg text-slate-500">
                          ⇄
                        </span>
                        <span className="font-number text-base font-black text-emerald-700">
                          混合紙幣
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <p className="text-base font-black text-slate-700 bg-slate-100 px-4 py-1.5 rounded-lg mt-10 mb-4 inline-block">
                  👮‍♂️ 守法教育討論專區 (第 10 題情境)
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {FIXED_QUESTION_BANK.scenario.map((scen) => (
                    <div
                      key={scen.id}
                      className="bg-white border-2 border-amber-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="bg-emerald-500 text-white text-xs font-black px-3 py-1 rounded-xl">
                            情境
                          </span>
                          <span className="text-xs font-black text-emerald-800 bg-emerald-100 px-3 py-1 rounded-md">
                            {scen.title}
                          </span>
                        </div>
                        <p className="text-base font-bold text-slate-800 leading-snug mb-3">
                          {scen.prompt}
                        </p>
                      </div>
                      <div className="text-xs font-medium text-emerald-800 bg-emerald-50 p-3 rounded-xl border border-emerald-200 leading-relaxed mt-4">
                        👮‍♂️{' '}
                        <strong className="font-black">教學討論重點：</strong>
                        即使機器故障，不屬於自己的金錢也絕不能私自帶走，誠實並點算清楚退回才是守法、合乎道德的優秀品格。
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </main>
        )}
      </div>
    </div>
  );
}
