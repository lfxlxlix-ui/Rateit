import { useEffect, useState, type FormEvent } from "react";

type Tab = "Главная" | "Друзья" | "Играть" | "История" | "Профиль";
const tabs: Tab[] = ["Главная", "Друзья", "Играть", "История", "Профиль"];

const demoMatches = [
  { map: "Sandstone", mode: "5×5", result: "Победа", score: "13 : 9", elo: "+24", date: "Сегодня" },
  { map: "Rust", mode: "2×2", result: "Поражение", score: "8 : 13", elo: "−17", date: "Вчера" },
  { map: "Province", mode: "5×5", result: "Победа", score: "13 : 6", elo: "+21", date: "18 ноя" }
];

type LeaderRow={id:string;nickname:string;elo:number;position:number;challenger:boolean;level:number};
function Home({ go }: { go: (tab: Tab) => void }) {
 const [leaders,setLeaders]=useState<LeaderRow[]>([]);
 const [leaderLoading,setLeaderLoading]=useState(true);
 useEffect(()=>{
  fetch("https://rateit-api-6chg.onrender.com/api/v1/leaderboard")
   .then(async response=>{const data=await response.json();if(!response.ok)throw new Error("Не удалось загрузить рейтинг.");setLeaders(data.players||[])})
   .catch(()=>setLeaders([]))
   .finally(()=>setLeaderLoading(false));
 },[]);
 return <>
  <section className="hero">
   <small>СОРЕВНОВАТЕЛЬНАЯ ПЛАТФОРМА · STANDOFF 2</small>
   <h1>ИГРАЙ.<br/><em>ПОДНИМАЙСЯ.</em></h1>
   <p>Твой рейтинг. Твои матчи. Твой путь на вершину.</p>
   <button className="primary" onClick={()=>go("Играть")}>НАЙТИ МАТЧ　↗</button>
   <button className="secondary" onClick={()=>go("Профиль")}>МОЙ ПРОФИЛЬ</button>
   <b className="watermark">R</b>
  </section>
  <section className="grid">
   <article className="card"><small>МАТЧМЕЙКИНГ</small><h2>Готов к игре?</h2><p>Выбери режим и найди игроков с близким рейтингом и игровым опытом.</p><button className="primary wide" onClick={()=>go("Играть")}>ПЕРЕЙТИ К ПОДБОРУ　→</button><small className="hint">Пока доступен тестовый режим. Реальная очередь — следующий этап.</small></article>
   <article className="card"><small>СТАРТОВЫЙ ПРОГРЕСС</small><div className="rank"><b>2</b><div><h2>Уровень 2</h2><p>Стартовый рейтинг</p></div></div><div className="elo">750 <span>ELO</span></div><div className="bar" aria-label="Прогресс до следующего уровня"><i style={{width:"0%"}}/></div><p className="between">Следующий уровень <b>150 ELO · 900</b></p></article>
  </section>
  <section className="features"><div><b>ЧЕСТНЫЙ ПОДБОР</b><span>Учитываем рейтинг и игровой опыт</span></div><div><b>ЕДИНЫЙ АККАУНТ</b><span>Android и Telegram в одном профиле</span></div><div><b>ТВОЯ СТАТИСТИКА</b><span>История матчей и прогресс ELO</span></div></section>
  <section className="home-extras"><article className="card"><small>ГЛОБАЛЬНЫЙ РЕЙТИНГ</small><h2>Таблица лидеров</h2>{leaderLoading?<p className="hint">Загружаем рейтинг…</p>:leaders.length===0?<p className="hint">Пока нет зарегистрированных игроков. Стань одним из первых!</p>:leaders.slice(0,10).map(player=><div className="leader-row" key={player.id}><b>#{player.position}</b><span>{player.nickname}{player.challenger?" · Challenger":""}</span><strong>{player.elo} ELO</strong></div>)}<p className="hint">Рейтинг формируется по ELO игроков RATEIT. Демонстрационные аккаунты не учитываются.</p></article><article className="card"><small>СЕЗОНЫ · ПЛАНИРУЮТСЯ</small><h2>Соревнуйся за место в топе</h2><p>Сезонные таблицы, турниры, награды и отдельная статистика каждого сезона — часть дорожной карты RATEIT.</p><button className="secondary wide" onClick={()=>go("Играть")}>ПЕРЕЙТИ К ТРЕНИРОВКЕ ↗</button></article></section>
 </>;
}

type QueueMatch={id:string;mode:string;status:string;created_at:string;map_name:string|null};
type QueuePlayer={user_id:string;nickname:string;team:number;elo:number;ready_status:string};
function RealQueue() {
 const [mode,setMode]=useState<"5x5"|"2x2">("5x5");
 const [status,setStatus]=useState<"idle"|"searching"|"found"|"in_progress">("idle");
 const [playersFound,setPlayersFound]=useState(0);
 const [playersNeeded,setPlayersNeeded]=useState(10);
 const [match,setMatch]=useState<QueueMatch|null>(null);
 const [players,setPlayers]=useState<QueuePlayer[]>([]);
 const [myReadyStatus,setMyReadyStatus]=useState("pending");
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 const apiBase="https://rateit-api-6chg.onrender.com";
 const token=()=>localStorage.getItem("rateit-session");
 const headers=()=>({authorization:`Bearer ${token()||""}`});
 const refresh=async()=>{
  const session=token();if(!session){setStatus("idle");return}
  const response=await fetch(`${apiBase}/api/v1/matchmaking/queue/status`,{headers:headers()});
  const data=await response.json();if(!response.ok)throw new Error(data.error||"Не удалось проверить очередь.");
  if(data.status==="searching"){
   setStatus("searching");setMode(data.mode);setPlayersFound(data.playersFound||0);setPlayersNeeded(data.playersNeeded|| (data.mode==="2x2"?4:10));
  }else if(data.status==="found"||data.status==="in_progress"){
   setStatus(data.status);const id=data.match?.id;if(id){setMatch(data.match);const detail=await fetch(`${apiBase}/api/v1/matches/${id}`,{headers:headers()});const matchData=await detail.json();if(detail.ok){setPlayers(matchData.players||[]);setMyReadyStatus(matchData.myReadyStatus||"pending")}}
  }else{setStatus("idle");setMatch(null);setPlayers([]);setPlayersFound(0)}
 };
 useEffect(()=>{void refresh().catch(error=>setMessage(error instanceof Error?error.message:"Ошибка очереди."))},[]);
 useEffect(()=>{
  if(status!=="searching"&&status!=="found"&&status!=="in_progress")return;
  const timer=window.setInterval(()=>{void refresh().catch(error=>setMessage(error instanceof Error?error.message:"Ошибка обновления очереди."))},4000);
  return()=>window.clearInterval(timer);
 },[status,match?.id]);
 const join=async()=>{
  if(!token()){setMessage("Сначала войди в аккаунт RATEIT.");return}
  setBusy(true);setMessage("");
  try{
   const response=await fetch(`${apiBase}/api/v1/matchmaking/queue/join`,{method:"POST",headers:{"content-type":"application/json",...headers()},body:JSON.stringify({mode})});
   const data=await response.json();if(!response.ok)throw new Error(data.error||"Не удалось начать поиск.");
   if(data.status==="searching"){setStatus("searching");setPlayersFound(data.playersFound||0);setPlayersNeeded(data.playersNeeded|| (mode==="2x2"?4:10));setMessage("Ты добавлен в очередь. Ожидаем подходящих игроков.");}
   else if(data.status==="found"){setStatus("found");setMatch({id:data.matchId,mode:data.mode,status:"ready",created_at:new Date().toISOString(),map_name:null});setPlayers(data.players||[]);setMyReadyStatus("pending");setMessage("Матч найден! Подтверди участие.");}
  }catch(error){setMessage(error instanceof Error?error.message:"Ошибка поиска.")}
  finally{setBusy(false)}
 };
 const cancel=async()=>{
  setBusy(true);
  try{const response=await fetch(`${apiBase}/api/v1/matchmaking/queue/cancel`,{method:"POST",headers:headers()});const data=await response.json();if(!response.ok)throw new Error(data.error||"Не удалось отменить поиск.");setStatus("idle");setMatch(null);setPlayers([]);setMessage("Поиск отменён.");}
  catch(error){setMessage(error instanceof Error?error.message:"Ошибка отмены.")}
  finally{setBusy(false)}
 };
 const ready=async()=>{
  if(!match)return;setBusy(true);
  try{const response=await fetch(`${apiBase}/api/v1/matches/${match.id}/ready`,{method:"POST",headers:headers()});const data=await response.json();if(!response.ok)throw new Error(data.error||"Не удалось подтвердить участие.");setMyReadyStatus("accepted");setMessage(data.allReady?"Все игроки готовы. Матч перешёл в статус игры.":"Готово! Ожидаем подтверждения остальных игроков.");await refresh();}
  catch(error){setMessage(error instanceof Error?error.message:"Ошибка подтверждения.")}
  finally{setBusy(false)}
 };
 const declineMatch=async()=>{
  if(!match)return;setBusy(true);
  try{const response=await fetch(`${apiBase}/api/v1/matches/${match.id}/decline`,{method:"POST",headers:headers()});const data=await response.json();if(!response.ok)throw new Error(data.error||"Не удалось отклонить матч.");setStatus("idle");setMatch(null);setPlayers([]);setMessage(data.message||"Матч отклонён.");}
  catch(error){setMessage(error instanceof Error?error.message:"Ошибка отклонения матча.")}
  finally{setBusy(false)}
 };
 return <article className="card real-queue"><small>ОСНОВНОЙ РЕЖИМ · РЕАЛЬНЫЕ ИГРОКИ</small><h2>Рейтинговый матчмейкинг</h2><p>Подбор учитывает режим, ELO и разницу игровых часов не более 50. Для поиска нужен аккаунт, Standoff 2 ID и заполненные часы в профиле.</p>{status==="idle"&&<><div className="modes">{(["5x5","2x2"] as const).map(value=><button key={value} className={mode===value?"chosen":""} onClick={()=>setMode(value)}>{value==="5x5"?"5×5":"2×2"}</button>)}</div><button className="primary wide" disabled={busy} onClick={()=>void join()}>{busy?"ПОДКЛЮЧАЕМСЯ…":"НАЙТИ РЕАЛЬНЫЙ МАТЧ ↗"}</button></>}{status==="searching"&&<div className="queue-live"><div className="found-label">● ПОИСК ИДЁТ · {mode==="5x5"?"5×5":"2×2"}</div><h3>{playersFound} / {playersNeeded} игроков</h3><div className="bar"><i style={{width:`${Math.min(100,playersFound/playersNeeded*100)}%`}}/></div><p>Ищем игроков с подходящими игровыми часами (±50).</p><button className="secondary wide" disabled={busy} onClick={()=>void cancel()}>ОТМЕНИТЬ ПОИСК</button></div>}{(status==="found"||status==="in_progress")&&match&&<div className="queue-live"><div className="found-label">{status==="found"?"✓ МАТЧ НАЙДЕН":"МАТЧ ПОДТВЕРЖДЁН"}</div><h3>{match.mode==="5x5"?"Режим 5×5":"Режим 2×2"}</h3><div className="demo-teams"><div><small>КОМАНДА A</small>{players.filter(p=>p.team===1).map(p=><span key={p.user_id}>{p.nickname} · {p.elo} ELO</span>)}</div><div><small>КОМАНДА B</small>{players.filter(p=>p.team===2).map(p=><span key={p.user_id}>{p.nickname} · {p.elo} ELO</span>)}</div></div>{status==="found"&&<button className="primary wide" disabled={busy||myReadyStatus==="accepted"} onClick={()=>void ready()}>{myReadyStatus==="accepted"?"ТЫ ПОДТВЕРДИЛ УЧАСТИЕ":"ПОДТВЕРДИТЬ УЧАСТИЕ ✓"}</button>}<button className="secondary wide" disabled={busy} onClick={()=>void declineMatch()}>ОТКЛОНИТЬ МАТЧ</button>{status==="in_progress"&&<p className="notice">Все игроки подтвердили участие. Следующий этап — выбор карты и лобби матча.</p>}<p className="hint">Готовы: {players.filter(p=>p.ready_status==="accepted").length} / {players.length}</p></div>}{message&&<p className="hint" role="status">{message}</p>}</article>;
}

function Play() {
  const [mode, setMode] = useState<"5×5" | "2×2">("5×5");
  const [stage, setStage] = useState<"setup" | "searching" | "found" | "banning" | "finished" | "lobby" | "result" | "completed">("setup");
  const [banned, setBanned] = useState<string[]>([]);
  const [botTurn, setBotTurn] = useState(false);
  const [readySeconds, setReadySeconds] = useState(30);
  const [demoScore, setDemoScore] = useState({ teamA: 13, teamB: 8 });
  const maps = ["Sandstone", "Province", "Rust", "Zone 9", "Breeze", "Dune", "Sakura"];
  const remaining = maps.filter((map) => !banned.includes(map));

  useEffect(() => {
    if (stage !== "searching") return;
    const timer = window.setTimeout(() => setStage("found"), 1400);
    return () => window.clearTimeout(timer);
  }, [stage]);

  useEffect(() => {
    if (stage !== "found") return;
    setReadySeconds(30);
    const timer = window.setInterval(() => {
      setReadySeconds((seconds) => {
        if (seconds <= 1) {
          window.clearInterval(timer);
          setStage("setup");
          return 0;
        }
        return seconds - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stage]);

  useEffect(() => {
    if (stage !== "banning" || !botTurn) return;
    const timer = window.setTimeout(() => {
      const available = maps.filter((map) => !banned.includes(map));
      if (available.length === 0) return;
      const pick = available[Math.floor(Math.random() * available.length)];
      const next = [...banned, pick];
      setBanned(next);
      setBotTurn(false);
      if (next.length >= 6) setStage("finished");
    }, 900);
    return () => window.clearTimeout(timer);
  }, [stage, botTurn, banned]);

  const startSearch = () => {
    setBanned([]);
    setBotTurn(false);
    setStage("searching");
  };
  const cancel = () => {
    setStage("setup");
    setBanned([]);
    setBotTurn(false);
  };
  const accept = () => {
    setStage("banning");
    setBanned([]);
  };
  const banMap = (map: string) => {
    if (stage !== "banning" || botTurn || banned.includes(map)) return;
    const next = [...banned, map];
    setBanned(next);
    if (next.length >= 6) setStage("finished");
    else setBotTurn(true);
  };

  return <section className="page">
    <small>ДЕМО-МАТЧМЕЙКИНГ · БЕЗ РЕАЛЬНЫХ ИГРОКОВ</small>
    <h1 className="page-title">НАЙДИ СВОЮ <em>ИГРУ</em></h1>\n    <RealQueue/>
    {stage === "setup" && <article className="card">
      <h2>Тренировочный поиск с ботами</h2>
      <p>Запусти тестовую катку: боты найдутся автоматически, примут матч, а затем вы по очереди забаните карты. Никакие реальные игроки не подключаются.</p>
      <div className="modes">{(["5×5", "2×2"] as const).map((x) => <button key={x} className={mode === x ? "chosen" : ""} onClick={() => setMode(x)}>{x}</button>)}</div>
      <div className="queue-info"><span>Режим</span><b>{mode}</b><span>Твой тестовый ELO</span><b>750</b><span>Состав</span><b>{mode === "5×5" ? "9 ботов и ты" : "3 бота и ты"}</b><span>Карты в пуле</span><b>7 · банов 6</b></div>
      <button className="primary wide" onClick={startSearch}>НАЧАТЬ ПОИСК С БОТАМИ ↗</button>
      <p className="hint">Это локальная симуляция интерфейса. Рейтинг и статистика аккаунта не меняются.</p>
    </article>}
    {stage === "searching" && <article className="card demo-stage">
      <div className="search-orbit">R</div><h2>Ищем соперников...</h2><p>Подбираем тестовых ботов для режима {mode}.</p>
      <div className="bot-squad"><span>ТЫ</span>{Array.from({length: mode === "5×5" ? 9 : 3}, (_,i)=><span key={i}>BOT</span>)}</div>
      <button className="secondary wide" onClick={cancel}>ОТМЕНИТЬ ПОИСК</button>
    </article>}
    {stage === "found" && <article className="card demo-stage">
      <div className="found-label">✓ МАТЧ НАЙДЕН · 00:{String(readySeconds).padStart(2, "0")}</div><h2>Все игроки готовы?</h2><p>Тестовое лобби {mode}. Боты уже автоматически подтвердили участие. Подтверди матч за 30 секунд.</p>
      <div className="ready-list"><div><b>ТЫ · Игрок RATEIT</b><strong className="waiting-you">ОЖИДАЕТ ПОДТВЕРЖДЕНИЯ</strong></div>{Array.from({length: mode === "5×5" ? 9 : 3},(_,i)=><div key={i}><b>Бот_{String(i+1).padStart(2,"0")}</b><strong className="win">✓ ГОТОВ</strong></div>)}</div>
      <button className="primary wide" onClick={accept}>ПРИНЯТЬ МАТЧ ✓</button>
      <button className="secondary wide" onClick={cancel}>ОТКЛОНИТЬ</button>
    </article>}
    {stage === "banning" && <article className="card demo-stage">
      <div className="found-label">ЛОББИ · {mode}</div><h2>Бан карт</h2><p>{botTurn ? "Ход капитана соперников — боты выбирают карту..." : "Твой ход: выбери карту, которую хочешь забанить."}</p>
      <div className="ban-progress"><span>Забанено карт</span><b>{banned.length} / 6</b></div><div className="ban-track">{Array.from({length:6},(_,i)=><i key={i} className={i < banned.length ? "done" : ""}/>)}</div>
      <div className="map-grid">{maps.map((map)=> <button type="button" key={map} disabled={banned.includes(map) || botTurn} className={banned.includes(map) ? "map-banned" : ""} onClick={()=>banMap(map)}><b>{map}</b><span>{banned.includes(map) ? "ЗАБАНЕНА" : "НАЖМИ, ЧТОБЫ ЗАБАНИТЬ"}</span></button>)}</div>
      <p className="hint">Баны чередуются: ты — капитан ботов — ты — капитан ботов. После шести банов останется одна карта.</p>
      <button className="secondary wide" onClick={cancel}>ЗАВЕРШИТЬ ДЕМО</button>
    </article>}
    {stage === "finished" && <article className="card demo-stage">
      <div className="found-label">✓ КАРТА ВЫБРАНА</div><h2>Матч готов к старту!</h2><p>После шести банов для игры осталась карта:</p>
      <div className="final-map">{remaining[0] ?? "Карта не определена"}</div>
      <div className="queue-info"><span>Режим</span><b>{mode}</b><span>Забанено</span><b>{banned.length} карт</b><span>Участники</span><b>Ты и боты</b></div>
      <p className="notice">Демо завершено. Настоящая игровая комната в Standoff 2 не создавалась.</p>
      <button className="primary wide" onClick={()=>setStage("lobby")}>ПРОДОЛЖИТЬ В ЛОББИ ↗</button>
      <button className="secondary wide" onClick={cancel}>ВЕРНУТЬСЯ</button>
    </article>}
    {stage === "lobby" && <article className="card demo-stage">
      <div className="found-label">ЛОББИ СОЗДАНО · ДЕМО</div><h2>Команды готовы</h2><p>Карта: <b>{remaining[0]}</b> · Режим {mode}. Это демонстрация лобби — настоящая комната в игре не создаётся.</p>
      <div className="demo-teams"><div><small>КОМАНДА A</small><b>ТЫ · Игрок RATEIT</b>{Array.from({length:mode==="5×5"?4:1},(_,i)=><span key={i}>Бот союзник {i+1}</span>)}</div><div><small>КОМАНДА B</small>{Array.from({length:mode==="5×5"?5:2},(_,i)=><span key={i}>Бот соперник {i+1}</span>)}</div></div>
      <p className="notice">В настоящей версии здесь появятся данные комнаты и инструкции для ручного входа в Standoff 2.</p>
      <button className="primary wide" onClick={()=>setStage("result")}>ЗАВЕРШИТЬ ДЕМО-МАТЧ</button>
      <button className="secondary wide" onClick={cancel}>ВЫЙТИ ИЗ ЛОББИ</button>
    </article>}
    {stage === "result" && <article className="card demo-stage">
      <div className="found-label">РЕЗУЛЬТАТ МАТЧА · ДЕМО</div><h2>Введи счёт</h2><p>Проверь экран отправки результата. Эти данные никуда не отправляются.</p>
      <div className="score-entry"><label>КОМАНДА A<input type="number" min="0" max="13" value={demoScore.teamA} onChange={e=>setDemoScore({...demoScore,teamA:Math.max(0,Math.min(13,Number(e.target.value)))})}/></label><b>:</b><label>КОМАНДА B<input type="number" min="0" max="13" value={demoScore.teamB} onChange={e=>setDemoScore({...demoScore,teamB:Math.max(0,Math.min(13,Number(e.target.value)))})}/></label></div>
      <button className="primary wide" onClick={()=>setStage("completed")}>ПОДТВЕРДИТЬ РЕЗУЛЬТАТ</button>
      <button className="secondary wide" onClick={()=>setStage("lobby")}>НАЗАД В ЛОББИ</button>
    </article>}
    {stage === "completed" && <article className="card demo-stage">
      <div className="found-label">✓ ДЕМО ЗАВЕРШЕНО</div><h2>{demoScore.teamA===demoScore.teamB?"Ничья":demoScore.teamA>demoScore.teamB?"Победа команды A":"Победа команды B"}</h2>
      <div className="final-map">{demoScore.teamA} : {demoScore.teamB}</div><p>Карта: {remaining[0]} · Режим {mode}</p>
      <p className="notice">Результат показан только для проверки интерфейса. Матч не записан в историю, ELO не изменён.</p>
      <button className="primary wide" onClick={startSearch}>СЫГРАТЬ ЕЩЁ РАЗ ↗</button><button className="secondary wide" onClick={cancel}>В ГЛАВНОЕ МЕНЮ ПОИСКА</button>
    </article>}
  </section>;
}
type Friend = { id:string; nickname:string; elo:number; status:"pending"|"accepted"; direction:"incoming"|"outgoing" };
type PartyState = {id:string;leaderUserId:string;maxMembers:number;members:{id:string;nickname:string;elo:number;role:string}[]};
type PartyInvite = {invite_id:string;party_id:string;inviter_nickname:string;max_members:number;member_count:number};
function Friends() {
 const [friends,setFriends]=useState<Friend[]>([]);
 const [nickname,setNickname]=useState("");
 const [message,setMessage]=useState("");
 const [loading,setLoading]=useState(true);
 const [party,setParty]=useState<PartyState|null>(null);
 const [partyInvites,setPartyInvites]=useState<PartyInvite[]>([]);
 const [busy,setBusy]=useState(false);
 const apiBase="https://rateit-api-6chg.onrender.com";
 const token=()=>localStorage.getItem("rateit-session");
 const authHeaders=()=>({authorization:`Bearer ${token()||""}`});
 const load=async()=>{
  const session=token();
  if(!session){setLoading(false);setMessage("Войди в RATEIT, чтобы использовать друзей и пати.");return}
  try{
   const [fr,pr]=await Promise.all([
    fetch(`${apiBase}/api/v1/friends`,{headers:authHeaders()}),
    fetch(`${apiBase}/api/v1/party`,{headers:authHeaders()})
   ]);
   const fd=await fr.json(),pd=await pr.json();
   if(!fr.ok)throw new Error(fd.error||"Не удалось загрузить друзей.");
   if(!pr.ok)throw new Error(pd.error||"Не удалось загрузить пати.");
   setFriends(fd.friends||[]);setParty(pd.party||null);setPartyInvites(pd.invites||[]);
  }catch(error){setMessage(error instanceof Error?error.message:"Ошибка загрузки сообщества.")}
  finally{setLoading(false)}
 };
 useEffect(()=>{void load()},[]);
 const add=async()=>{
  if(!token()){setMessage("Сначала войди в аккаунт RATEIT.");return}
  if(!nickname.trim()){setMessage("Введи точный ник RATEIT.");return}
  setBusy(true);
  try{
   const response=await fetch(`${apiBase}/api/v1/friends/request`,{method:"POST",headers:{"content-type":"application/json",...authHeaders()},body:JSON.stringify({nickname:nickname.trim()})});
   const data=await response.json();if(!response.ok)throw new Error(data.error||"Не удалось отправить запрос.");
   setNickname("");setMessage(data.message||"Запрос отправлен.");await load();
  }catch(error){setMessage(error instanceof Error?error.message:"Ошибка отправки запроса.")}
  finally{setBusy(false)}
 };
 const respondFriend=async(userId:string,action:"accept"|"decline")=>{
  setBusy(true);
  try{
   const response=await fetch(`${apiBase}/api/v1/friends/respond`,{method:"POST",headers:{"content-type":"application/json",...authHeaders()},body:JSON.stringify({userId,action})});
   const data=await response.json();if(!response.ok)throw new Error(data.error||"Не удалось обработать запрос.");
   setMessage(action==="accept"?"Запрос принят. Вы теперь друзья.":"Запрос отклонён.");await load();
  }catch(error){setMessage(error instanceof Error?error.message:"Ошибка запроса.")}
  finally{setBusy(false)}
 };
 const removeFriend=async(friend:Friend)=>{
  setBusy(true);
  try{
   const response=await fetch(`${apiBase}/api/v1/friends/${friend.id}`,{method:"DELETE",headers:authHeaders()});
   const data=await response.json();if(!response.ok)throw new Error(data.error||"Не удалось удалить друга.");
   setMessage("Игрок удалён из списка друзей.");await load();
  }catch(error){setMessage(error instanceof Error?error.message:"Ошибка удаления.")}
  finally{setBusy(false)}
 };
 const createParty=async(maxMembers:2|5)=>{
  setBusy(true);
  try{
   const response=await fetch(`${apiBase}/api/v1/party/create`,{method:"POST",headers:{"content-type":"application/json",...authHeaders()},body:JSON.stringify({maxMembers})});
   const data=await response.json();if(!response.ok)throw new Error(data.error||"Не удалось создать пати.");
   setMessage(`Пати ${maxMembers}×${maxMembers} создана. Теперь можно приглашать друзей.`);await load();
  }catch(error){setMessage(error instanceof Error?error.message:"Ошибка создания пати.")}
  finally{setBusy(false)}
 };
 const inviteToParty=async(friend:Friend)=>{
  if(!party)return;
  setBusy(true);
  try{
   const response=await fetch(`${apiBase}/api/v1/party/invite`,{method:"POST",headers:{"content-type":"application/json",...authHeaders()},body:JSON.stringify({userId:friend.id})});
   const data=await response.json();if(!response.ok)throw new Error(data.error||"Не удалось пригласить игрока.");
   setMessage(`Приглашение отправлено игроку ${friend.nickname}.`);
  }catch(error){setMessage(error instanceof Error?error.message:"Ошибка приглашения.")}
  finally{setBusy(false)}
 };
 const respondParty=async(inviteId:string,action:"accept"|"decline")=>{
  setBusy(true);
  try{
   const response=await fetch(`${apiBase}/api/v1/party/respond`,{method:"POST",headers:{"content-type":"application/json",...authHeaders()},body:JSON.stringify({inviteId,action})});
   const data=await response.json();if(!response.ok)throw new Error(data.error||"Не удалось обработать приглашение.");
   setMessage(data.message|| (action==="accept"?"Ты вступил в пати.":"Приглашение отклонено."));await load();
  }catch(error){setMessage(error instanceof Error?error.message:"Ошибка приглашения.")}
  finally{setBusy(false)}
 };
 const leaveParty=async()=>{
  setBusy(true);
  try{
   const response=await fetch(`${apiBase}/api/v1/party/leave`,{method:"POST",headers:authHeaders()});
   const data=await response.json();if(!response.ok)throw new Error(data.error||"Не удалось выйти из пати.");
   setMessage(data.message||"Ты вышел из пати.");await load();
  }catch(error){setMessage(error instanceof Error?error.message:"Ошибка выхода из пати.")}
  finally{setBusy(false)}
 };
 const accepted=friends.filter(f=>f.status==="accepted");
 const incoming=friends.filter(f=>f.status==="pending"&&f.direction==="incoming");
 const outgoing=friends.filter(f=>f.status==="pending"&&f.direction==="outgoing");
 const isLeader=Boolean(party?.members.some(m=>m.role==="leader"&&m.id===party.leaderUserId));
 return <section className="page"><small>СООБЩЕСТВО</small><h1 className="page-title">ТВОИ <em>ДРУЗЬЯ</em></h1><article className="card friend-add"><h2>Добавить игрока</h2><p>Найди игрока по точному нику RATEIT и отправь запрос дружбы.</p><div className="friend-add-row"><input aria-label="Ник игрока" maxLength={24} value={nickname} onChange={e=>setNickname(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")void add()}} placeholder="Ник игрока RATEIT"/><button className="primary" disabled={busy} onClick={()=>void add()}>ОТПРАВИТЬ +</button></div>{message&&<p className="hint" role="status">{message}</p>}</article>
 <article className="card party-panel"><div className="friend-list-title"><h2>Твоя пати</h2><span>{party?party.members.length+" / "+party.maxMembers+" игроков":"не создана"}</span></div>{party?<><div className="party-slots">{party.members.map(member=><div className={`party-slot filled ${member.role==="leader"?"party-owner":""}`} key={member.id}><b>{member.nickname.slice(0,1).toUpperCase()}</b><span>{member.nickname}{member.role==="leader"?" · лидер":""}</span></div>)}{Array.from({length:Math.max(0,party.maxMembers-party.members.length)},(_,i)=><div className="party-slot" key={i}><b>＋</b><span>Свободный слот</span></div>)}</div><p className="hint">{isLeader?"Ты лидер пати. Приглашай друзей из списка ниже.":"Ты участник пати. Управление приглашениями доступно лидеру."}</p><button className="secondary wide" disabled={busy} onClick={()=>void leaveParty()}>{isLeader?"ЗАКРЫТЬ ПАТИ":"ВЫЙТИ ИЗ ПАТИ"}</button></>:<><p>Создай группу, выбрав формат под режим игры.</p><div className="modes"><button disabled={busy} onClick={()=>void createParty(2)}>СОЗДАТЬ 2×2</button><button disabled={busy} onClick={()=>void createParty(5)}>СОЗДАТЬ 5×5</button></div></>}</article>
 {partyInvites.length>0&&<article className="card friend-list-card"><div className="friend-list-title"><h2>Приглашения в пати</h2><span>{partyInvites.length}</span></div>{partyInvites.map(invite=><div className="friend-row" key={invite.invite_id}><div className="friend-avatar">＋</div><div className="friend-details"><b>{invite.inviter_nickname}</b><small>Пати · {invite.member_count}/{invite.max_members}</small></div><button className="primary invite-btn" disabled={busy} onClick={()=>void respondParty(invite.invite_id,"accept")}>ПРИНЯТЬ</button><button className="remove-friend" disabled={busy} aria-label="Отклонить приглашение" onClick={()=>void respondParty(invite.invite_id,"decline")}>×</button></div>)}</article>}
 {incoming.length>0&&<article className="card friend-list-card"><div className="friend-list-title"><h2>Входящие запросы</h2><span>{incoming.length}</span></div>{incoming.map(friend=><div className="friend-row" key={friend.id}><div className="friend-avatar">{friend.nickname.slice(0,1).toUpperCase()}</div><div className="friend-details"><b>{friend.nickname}</b><small>{friend.elo} ELO · запрос дружбы</small></div><button className="primary invite-btn" disabled={busy} onClick={()=>void respondFriend(friend.id,"accept")}>ПРИНЯТЬ</button><button className="remove-friend" disabled={busy} aria-label="Отклонить запрос" onClick={()=>void respondFriend(friend.id,"decline")}>×</button></div>)}</article>}
 <article className="card friend-list-card"><div className="friend-list-title"><h2>Мои друзья</h2><span>{accepted.length}</span></div>{loading?<p className="hint">Загружаем список…</p>:accepted.length===0?<div className="empty"><div className="empty-icon">♧</div><p>Пока нет друзей. Найди игрока и отправь запрос.</p></div>:accepted.map(friend=><div className="friend-row" key={friend.id}><div className="friend-avatar">{friend.nickname.slice(0,1).toUpperCase()}</div><div className="friend-details"><b>{friend.nickname}</b><small>{friend.elo} ELO · RATEIT</small></div><button className="secondary invite-btn" disabled={busy||!party||!isLeader} onClick={()=>void inviteToParty(friend)}>В ПАТИ</button><button className="remove-friend" disabled={busy} aria-label={`Удалить ${friend.nickname}`} onClick={()=>void removeFriend(friend)}>×</button></div>)}{outgoing.length>0&&<><div className="friend-list-title"><h2>Ожидают ответа</h2><span>{outgoing.length}</span></div>{outgoing.map(friend=><div className="friend-row" key={friend.id}><div className="friend-avatar">{friend.nickname.slice(0,1).toUpperCase()}</div><div className="friend-details"><b>{friend.nickname}</b><small>{friend.elo} ELO · запрос отправлен</small></div></div>)}</>}</article>
 </section>;
}

type HistoryMatch={id:string;mode:string;map_name:string|null;team_a_score:number|null;team_b_score:number|null;team:number;elo_before:number;elo_change:number|null;kills:number|null;deaths:number|null;completed_at:string|null;result:"win"|"loss"|"draw"};
function History() {
 const [filter,setFilter]=useState<"Все"|"Победы"|"Поражения">("Все");
 const [matches,setMatches]=useState<HistoryMatch[]>([]);
 const [loading,setLoading]=useState(true);
 const [message,setMessage]=useState("");
 const apiBase="https://rateit-api-6chg.onrender.com";
 useEffect(()=>{
  const token=localStorage.getItem("rateit-session");
  if(!token){setLoading(false);setMessage("Войди в RATEIT, чтобы увидеть настоящую историю матчей.");return}
  fetch(`${apiBase}/api/v1/matches/history`,{headers:{authorization:`Bearer ${token}`}})
   .then(async response=>{const data=await response.json();if(!response.ok)throw new Error(data.error||"Не удалось загрузить историю.");setMatches(data.matches||[])})
   .catch(error=>setMessage(error instanceof Error?error.message:"Ошибка загрузки истории."))
   .finally(()=>setLoading(false));
 },[]);
 const visible=matches.filter(m=>filter==="Все"||(filter==="Победы"?m.result==="win":m.result==="loss"));
 const wins=matches.filter(m=>m.result==="win").length;
 const rate=matches.length?Math.round(wins/matches.length*100):0;
 const label=(result:HistoryMatch["result"])=>result==="win"?"Победа":result==="loss"?"Поражение":"Ничья";
 return <section className="page"><small>ТВОИ РЕЗУЛЬТАТЫ</small><h1 className="page-title">ИСТОРИЯ <em>МАТЧЕЙ</em></h1><article className="card"><div className="history-summary"><div><strong>{matches.length}</strong><span>матчей RATEIT</span></div><div><strong>{wins}</strong><span>побед</span></div><div><strong>{rate}%</strong><span>винрейт</span></div></div><div className="history-filters">{(["Все","Победы","Поражения"] as const).map(item=><button key={item} className={filter===item?"chosen":""} onClick={()=>setFilter(item)}>{item}</button>)}</div>{loading?<p className="hint">Загружаем историю…</p>:visible.map(match=><div className="match-row" key={match.id}><div><b>{match.map_name||"Карта не указана"}</b><small>{match.mode==="5x5"?"5×5":"2×2"} · {match.completed_at?new Date(match.completed_at).toLocaleDateString("ru-RU"):"дата не указана"}</small></div><span className={match.result==="win"?"win":match.result==="loss"?"loss":""}>{label(match.result)}</span><b>{match.team_a_score??"—"} : {match.team_b_score??"—"}</b><strong className={match.elo_change&&match.elo_change>0?"win":match.elo_change&&match.elo_change<0?"loss":""}>{match.elo_change==null?"—":match.elo_change>0?"+"+match.elo_change:match.elo_change}</strong></div>)}{!loading&&visible.length===0&&<div className="empty"><div className="empty-icon">▤</div><p>{matches.length===0?"Завершённых матчей RATEIT пока нет.":"В этой категории матчей нет."}</p></div>}{message&&<p className="hint" role="status">{message}</p>}<p className="hint">В истории отображаются только матчи, записанные и завершённые в RATEIT.</p></article></section>;
}


type PlayerProfile={nickname:string;playerId:string;hours:string;elo:number;level:number;matches:number;wins:number;losses:number;kills:number;deaths:number};
const emptyProfile:PlayerProfile={nickname:"Игрок RATEIT",playerId:"",hours:"",elo:750,level:2,matches:0,wins:0,losses:0,kills:0,deaths:0};
function Profile() {
 const [profile,setProfile]=useState<PlayerProfile>(emptyProfile);
 const [draft,setDraft]=useState(profile);
 const [editing,setEditing]=useState(false);
 const [message,setMessage]=useState("");
 const [authenticated,setAuthenticated]=useState(false);
 const [loading,setLoading]=useState(true);
 const apiBase="https://rateit-api-6chg.onrender.com";
 useEffect(()=>{
  const token=localStorage.getItem("rateit-session");
  if(!token){setLoading(false);return}
  fetch(`${apiBase}/api/v1/auth/me`,{headers:{authorization:`Bearer ${token}`}})
   .then(async response=>{const data=await response.json();if(!response.ok)throw new Error(data.error||"Не удалось загрузить профиль.");const u=data.user;const next={nickname:u.nickname||"Игрок RATEIT",playerId:u.standoff2_id||"",hours:u.verified_hours==null?"":String(u.verified_hours),elo:u.elo??750,level:u.level??2,matches:u.matches_played??0,wins:u.wins??0,losses:u.losses??0,kills:u.kills??0,deaths:u.deaths??0};setProfile(next);setDraft(next);setAuthenticated(true)})
   .catch(error=>setMessage(error instanceof Error?error.message:"Ошибка загрузки профиля."))
   .finally(()=>setLoading(false));
 },[]);
 const save=async()=>{
  if(!authenticated){setMessage("Войди в RATEIT, чтобы сохранять профиль.");return}
  const nickname=draft.nickname.trim();
  if(!nickname||nickname.length>24){setMessage("Ник должен содержать от 1 до 24 символов.");return}
  if(draft.hours.trim()&&(!/^\\d+$/.test(draft.hours.trim())||Number(draft.hours)>100000)){setMessage("Укажи целое количество часов от 0 до 100000.");return}
  const token=localStorage.getItem("rateit-session");
  try{
   const response=await fetch(`${apiBase}/api/v1/profile`,{method:"PATCH",headers:{"content-type":"application/json",authorization:`Bearer ${token||""}`},body:JSON.stringify({nickname,...(!profile.playerId&&draft.playerId.trim()?{standoff2Id:draft.playerId.trim()}: {}),...(draft.hours.trim()?{hours:Number(draft.hours)}:{})})});
   const data=await response.json();
   if(!response.ok)throw new Error(data.error||"Не удалось сохранить профиль.");
   const next={...profile,nickname:data.user.nickname,playerId:data.user.standoff2_id||"",hours:data.user.verified_hours==null?profile.hours:String(data.user.verified_hours)};
   setProfile(next);setDraft(next);setEditing(false);
   setMessage(next.playerId?"Профиль сохранён. Standoff 2 ID закреплён за аккаунтом и больше не изменяется.":"Ник сохранён. Standoff 2 ID можно привязать один раз.");
  }catch(error){setMessage(error instanceof Error?error.message:"Ошибка сохранения профиля.")}
 };
 const logout=async()=>{
  const token=localStorage.getItem("rateit-session");
  try{
   if(token) await fetch(`${apiBase}/api/v1/auth/logout`,{method:"POST",headers:{authorization:`Bearer ${token}`}});
  }catch{
   // Локальная сессия всё равно будет удалена, даже если API временно недоступен.
  }
  localStorage.removeItem("rateit-session");
  localStorage.removeItem("rateit-user");
  window.location.assign("/");
 };
 const shownHours=profile.hours?`${Math.floor(Number(profile.hours)/10)*10}+`:"не подтверждены";
 return <section className="page"><small>АККАУНТ И СТАТИСТИКА</small><h1 className="page-title">ТВОЙ <em>ПРОФИЛЬ</em></h1><article className="card profile-card"><div className="profile-head"><div className="profile-avatar">{profile.nickname.slice(0,1).toUpperCase()}</div><div><h2>{profile.nickname}</h2><p>Standoff 2 ID: {profile.playerId||"не привязан"}</p><p>Игровые часы: {shownHours}</p></div><b className="level-badge">{profile.level}</b></div>{editing?<div className="profile-editor"><label>Игровой ник<input maxLength={24} value={draft.nickname} onChange={e=>setDraft({...draft,nickname:e.target.value})}/></label><label>Standoff 2 ID<input maxLength={64} value={draft.playerId} disabled={Boolean(profile.playerId)} onChange={e=>setDraft({...draft,playerId:e.target.value})} placeholder={profile.playerId?"ID уже закреплён":"Введи свой ID один раз"}/></label><label>Игровые часы<input inputMode="numeric" value={draft.hours} onChange={e=>setDraft({...draft,hours:e.target.value.replace(/\D/g,"").slice(0,6)})} placeholder="Например, 187"/></label>{profile.playerId&&<p className="hint">Этот ID уже использован для аккаунта и не может быть изменён или перенесён.</p>}<div className="editor-actions"><button className="primary" onClick={()=>void save()}>СОХРАНИТЬ</button><button className="secondary" onClick={()=>{setDraft(profile);setEditing(false);setMessage("")}}>ОТМЕНА</button></div></div>:<button className="secondary edit-profile" disabled={!authenticated||loading} onClick={()=>{setDraft(profile);setEditing(true)}}>{authenticated?"РЕДАКТИРОВАТЬ ПРОФИЛЬ ✎":"ВОЙДИ, ЧТОБЫ ИЗМЕНИТЬ ПРОФИЛЬ"}</button>}{message&&<p className="hint" role="status">{message}</p>}{loading&&<p className="hint">Загружаем профиль…</p>}<div className="elo">{profile.elo} <span>ELO · УРОВЕНЬ {profile.level}</span></div><div className="bar" aria-label="Прогресс до следующего уровня"><i style={{width:"0%"}}/></div><p className="between">Профиль RATEIT · единый для сайта и Telegram</p><div className="stats-grid"><div><b>{profile.deaths===0?(profile.kills?profile.kills.toFixed(1):"—"):(profile.kills/profile.deaths).toFixed(2)}</b><span>K/D</span></div><div><b>{profile.wins}</b><span>Победы</span></div><div><b>{profile.matches}</b><span>Матчи</span></div><div><b>{profile.matches?Math.round(profile.wins/profile.matches*100)+"%":"—"}</b><span>Винрейт</span></div></div><p className="notice">Standoff 2 ID закрепляется за аккаунтом один раз. Игровые часы указываются вручную и используются для подбора с разницей не более 50 часов.</p>{authenticated&&<button className="secondary wide logout-button" onClick={()=>void logout()}>ВЫЙТИ ИЗ АККАУНТА ↗</button>}</article></section>;
}


type AuthMode = "login" | "register" | "recover";
const authProviders = [
  { id: "google", label: "Google", mark: "G", icon: "google" },
  { id: "telegram", label: "Telegram", mark: "➤", icon: "telegram" },
  { id: "yandex", label: "Яндекс ID", mark: "Я", icon: "yandex" },
  { id: "discord", label: "Discord", mark: "D", icon: "discord" },
  { id: "github", label: "GitHub", mark: "⌘", icon: "github" },
] as const;

function AuthPanel({ close, initialMode = "login" }: { close: () => void; initialMode?: AuthMode }) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [identifier, setIdentifier] = useState("");
  const [loginName, setLoginName] = useState("");
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [recoveryPhrase, setRecoveryPhrase] = useState("");
  const [issuedRecoveryPhrase, setIssuedRecoveryPhrase] = useState("");
  const [notice, setNotice] = useState("");
  const [telegramChallengeId, setTelegramChallengeId] = useState("");
  const [telegramBotUrl, setTelegramBotUrl] = useState("");
  const [telegramCode, setTelegramCode] = useState("");
  const [telegramBusy, setTelegramBusy] = useState(false);
  const [telegramVerified, setTelegramVerified] = useState(false);
  const apiBase = "https://rateit-api-6chg.onrender.com";

  const startGoogleLogin = () => {
    setNotice("");
    window.location.assign(`${apiBase}/api/v1/auth/oauth/google/start`);
  };

  const startYandexLogin = () => {
    setNotice("");
    window.location.assign(`${apiBase}/api/v1/auth/oauth/yandex/start`);
  };

  const startDiscordLogin = () => {
    setNotice("");
    window.location.assign(`${apiBase}/api/v1/auth/oauth/discord/start`);
  };

  const startGitHubLogin = () => {
    setNotice("");
    window.location.assign(`${apiBase}/api/v1/auth/oauth/github/start`);
  };



  const startTelegramLogin = async () => {
    const telegramWindow = window.open("about:blank", "_blank");
    setTelegramBusy(true);
    setNotice("");
    setTelegramVerified(false);
    setTelegramChallengeId("");
    setTelegramCode("");
    sessionStorage.removeItem("rateit-telegram-challenge");
    try {
      const response = await fetch(`${apiBase}/api/v1/auth/telegram/start`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ purpose: "login" })
      });
      const data = await response.json() as { challengeId?: string; botUrl?: string; error?: string };
      if (!response.ok || !data.challengeId || !data.botUrl) throw new Error(data.error || "Не удалось создать запрос авторизации. Нажми Telegram ещё раз.");
      sessionStorage.setItem("rateit-telegram-challenge", data.challengeId);
      setTelegramChallengeId(data.challengeId);
      setTelegramBotUrl(data.botUrl);
      if (telegramWindow) telegramWindow.location.href = data.botUrl;
      else window.open(data.botUrl, "_blank", "noopener,noreferrer");
      setNotice("Открой бота по кнопке ниже и нажми Start один раз. Введи самый свежий код из этого запроса.");
    } catch (error) {
      telegramWindow?.close();
      setNotice(error instanceof Error ? error.message : "Ошибка подключения к RATEIT API.");
    } finally {
      setTelegramBusy(false);
    }
  };


  const resendTelegramCode = async () => {
    const challengeId = telegramChallengeId || sessionStorage.getItem("rateit-telegram-challenge") || "";
    if (!challengeId) {
      setNotice("Сначала открой бота и нажми Start один раз.");
      return;
    }
    setTelegramBusy(true);
    setNotice("");
    try {
      const response = await fetch(`${apiBase}/api/v1/auth/telegram/resend`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ challengeId })
      });
      const data = await response.json() as { message?: string; error?: string };
      if (!response.ok) throw new Error(data.error || "Не удалось отправить новый код.");
      setTelegramCode("");
      setNotice(data.message || "Новый код отправлен в Telegram.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Не удалось запросить новый код.");
    } finally {
      setTelegramBusy(false);
    }
  };

  const verifyTelegramCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const challengeId = telegramChallengeId || sessionStorage.getItem("rateit-telegram-challenge") || "";
    if (!challengeId || !/^[0-9a-f-]{36}$/i.test(challengeId)) {
      setNotice("Запрос авторизации потерян. Нажми Telegram ещё раз, открой бота и запроси новый код.");
      return;
    }
    setTelegramBusy(true);
    setNotice("");
    try {
      const response = await fetch(`${apiBase}/api/v1/auth/telegram/verify`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ challengeId, code: telegramCode })
      });
      const data = await response.json() as { verified?: boolean; accountExists?: boolean; registrationToken?: string; token?: string; user?: unknown; message?: string; error?: string };
      if (!response.ok) throw new Error(data.error || "Код не принят.");
      setTelegramVerified(Boolean(data.verified));
      if (data.verified && data.accountExists === false && data.registrationToken) {
        sessionStorage.removeItem("rateit-telegram-challenge");
        sessionStorage.setItem("rateit-telegram-registration-token", data.registrationToken);
        setMode("register");
        setTelegramVerified(false);
        setTelegramCode("");
        setNotice("Telegram подтверждён. Заполни форму ниже, чтобы создать аккаунт RATEIT.");
        return;
      }
      if (data.verified && data.accountExists !== false && data.token) {
        sessionStorage.removeItem("rateit-telegram-challenge");
        localStorage.setItem("rateit-session", data.token);
        if (data.user) localStorage.setItem("rateit-user", JSON.stringify(data.user));
        window.location.assign("/Is-this-your-account?");
        return;
      }
      setNotice(data.message || "Telegram подтверждён, но не удалось определить аккаунт. Попробуй ещё раз.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Ошибка проверки кода.";
      if (/недействителен|истёк|запрос авторизации/i.test(message)) {
        sessionStorage.removeItem("rateit-telegram-challenge");
        setTelegramChallengeId("");
      }
      setNotice(message);
    } finally {
      setTelegramBusy(false);
    }
  };

  const title = mode === "register" ? "СОЗДАТЬ АККАУНТ" : mode === "recover" ? "ВОССТАНОВЛЕНИЕ" : "С ВОЗВРАЩЕНИЕМ";

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTelegramBusy(true);
    setNotice("");
    try {
      if (mode === "recover") {
        const response = await fetch(`${apiBase}/api/v1/auth/recover`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ loginName: identifier, recoveryPhrase, newPassword: password })
        });
        const data = await response.json() as { message?: string; error?: string };
        if (!response.ok) throw new Error(data.error || "Не удалось восстановить пароль.");
        setMode("login");
        setPassword("");
        setRecoveryPhrase("");
        setNotice(data.message || "Пароль изменён. Войди с новым паролем.");
        return;
      }
      const endpoint = mode === "register" ? "/api/v1/auth/register" : "/api/v1/auth/login";
      const body = mode === "register"
        ? { nickname, loginName, password, telegramRegistrationToken: sessionStorage.getItem("rateit-telegram-registration-token") || undefined }
        : { identifier, password };
      const response = await fetch(`${apiBase}${endpoint}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = await response.json() as { token?: string; recoveryPhrase?: string; user?: { nickname?: string }; error?: string };
      if (!response.ok || !data.token) throw new Error(data.error || "Не удалось выполнить вход.");
      localStorage.setItem("rateit-session", data.token);
      if (data.user) localStorage.setItem("rateit-user", JSON.stringify(data.user));
      if (mode === "register") {
        sessionStorage.removeItem("rateit-telegram-registration-token");
        if (!data.recoveryPhrase) throw new Error("Аккаунт создан, но секретная фраза не получена. Не закрывай окно и обратись в поддержку RATEIT.");
        setIssuedRecoveryPhrase(data.recoveryPhrase);
        return;
      }
      close();
      window.location.assign("/");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Ошибка подключения к RATEIT API.");
    } finally {
      setTelegramBusy(false);
    }
  };

  return <div className="auth-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
    <section className="auth-panel" role="dialog" aria-modal="true" aria-labelledby="auth-title">
      <button className="auth-close" onClick={close} aria-label="Закрыть окно">×</button>
      <div className="auth-brand">RATE<span>IT</span></div>
      <small>ЕДИНЫЙ АККАУНТ · ВСЕ ПЛАТФОРМЫ</small>
      <h1 id="auth-title">{title}</h1>
      <p className="auth-subtitle">{issuedRecoveryPhrase ? "Сохрани секретную фразу — она понадобится, если забудешь пароль." : mode === "register" ? "Создай профиль RATEIT. После регистрации получишь секретную фразу для восстановления." : mode === "recover" ? "Введи логин и секретную фразу, полученную при регистрации." : "Войди удобным способом и продолжай свой путь."}</p>
      {mode !== "recover" && !issuedRecoveryPhrase && <div className="auth-providers">
        {authProviders.map((provider) => <button type="button" key={provider.id} disabled={telegramBusy} onClick={() => provider.id === "telegram" ? void startTelegramLogin() : provider.id === "google" ? startGoogleLogin() : provider.id === "yandex" ? startYandexLogin() : provider.id === "discord" ? startDiscordLogin() : provider.id === "github" ? startGitHubLogin() : undefined}>
          <b className="auth-provider-icon">{provider.icon ? <img src={`https://cdn.simpleicons.org/${provider.icon}`} alt="" loading="lazy" /> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5h18v11H3zM3.5 7l8.5 6 8.5-6" /></svg>}</b><span>{provider.label}</span><i>↗</i>
        </button>)}
      </div>}
      {telegramBotUrl && mode !== "recover" && mode !== "register" && <section className="telegram-auth-box">
        <p><b>1.</b> Открой бота и нажми Start один раз. Повторно вводить /start не нужно.</p>
        <a className="primary wide telegram-open" href={telegramBotUrl} target="_blank" rel="noreferrer">ОТКРЫТЬ TELEGRAM ↗</a>
        <button type="button" className="secondary wide telegram-refresh" disabled={telegramBusy} onClick={() => void resendTelegramCode()}>{telegramBusy ? "ОТПРАВЛЯЕМ..." : "ОТПРАВИТЬ НОВЫЙ КОД"}</button>
        <div className="telegram-warning"><b>⚠️ ВАЖНО — НЕ ПЕРЕДАВАЙ КОД</b><br/>Никому не сообщай код, даже людям, представляющимся администрацией RATEIT. Продажа, покупка, аренда и передача аккаунтов запрещены; за подтверждённые нарушения возможна блокировка, вплоть до перманентного бана.</div>
        {!telegramVerified ? <form className="auth-form" onSubmit={verifyTelegramCode}>
          <label>2. Шестизначный код из Telegram<input required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={telegramCode} onChange={e=>setTelegramCode(e.target.value.replace(/\D/g,"").slice(0,6))} placeholder="000000" /></label>
          <button className="primary wide" disabled={telegramBusy || telegramCode.length !== 6} type="submit">{telegramBusy ? "ПРОВЕРЯЕМ..." : "ПОДТВЕРДИТЬ КОД"}</button>
        </form> : <p className="auth-notice">Telegram подтверждён. Теперь заполни форму регистрации RATEIT.</p>}
      </section>}
      {mode !== "recover" && !issuedRecoveryPhrase && <div className="auth-divider"><span>ИЛИ ПО ПАРОЛЮ</span></div>}
      {!issuedRecoveryPhrase && <form onSubmit={submit} className="auth-form">
        {mode === "register" && <label>Игровой ник<input required maxLength={24} value={nickname} onChange={e => setNickname(e.target.value)} placeholder="Твой ник в RATEIT" /></label>}
        {mode === "register" && <label>Логин RATEIT<input required minLength={3} maxLength={24} value={loginName} onChange={e => setLoginName(e.target.value.replace(/\s/g, ""))} placeholder="Придумай уникальный логин" /></label>}
        {mode !== "register" && <label>Логин RATEIT<input required type="text" value={identifier} onChange={e => setIdentifier(e.target.value)} placeholder="Твой логин RATEIT" /></label>}
        {mode === "recover" && <label>Секретная фраза<input required type="text" autoComplete="off" value={recoveryPhrase} onChange={e => setRecoveryPhrase(e.target.value)} placeholder="Введи сохранённую фразу" /></label>}
        <label>{mode === "recover" ? "Новый пароль" : "Пароль"}<input required type="password" minLength={8} value={password} onChange={e => setPassword(e.target.value)} placeholder="Минимум 8 символов" autoComplete={mode === "login" ? "current-password" : "new-password"} /></label>
        <button className="primary wide" type="submit">{mode === "register" ? "СОЗДАТЬ АККАУНТ" : mode === "recover" ? "ВОССТАНОВИТЬ ДОСТУП" : "ВОЙТИ В RATEIT"} ↗</button>
      </form>}
      {issuedRecoveryPhrase && <section className="telegram-auth-box">
        <div className="telegram-warning"><b>ВАЖНО — СОХРАНИ СЕКРЕТНУЮ ФРАЗУ</b><br/>Она показывается только сейчас. Если потеряешь её, восстановить доступ этим способом не получится. Никому не сообщай эту фразу.</div>
        <code className="recovery-phrase">{issuedRecoveryPhrase}</code>
        <button type="button" className="secondary wide" onClick={() => { void navigator.clipboard?.writeText(issuedRecoveryPhrase); setNotice("Фраза скопирована. Сохрани её в надёжном месте."); }}>СКОПИРОВАТЬ ФРАЗУ</button>
        <button type="button" className="primary wide" onClick={() => { setIssuedRecoveryPhrase(""); close(); window.location.assign("/"); }}>Я СОХРАНИЛ ФРАЗУ — ПРОДОЛЖИТЬ</button>
      </section>}
      {notice && <p className="auth-notice" role="status">{notice}</p>}
      <div className="auth-links">
        {mode === "login" && <button onClick={() => {setMode("recover");setNotice("");}}>Забыли пароль?</button>}
        {mode === "register" && <button onClick={() => {setMode("login");setNotice("");}}>Уже есть аккаунт? Войти</button>}
        {mode === "recover" && <button onClick={() => {setMode("login");setNotice("");}}>Вернуться ко входу</button>}
      </div>
      <p className="auth-footnote">Пароль и секретная фраза хранятся на сервере только в виде криптографических хешей.</p>
    </section>
  </div>;
}

function TelegramAccountConfirm() {
  let user: { nickname?: string; login_name?: string; loginName?: string; email?: string } = {};
  try { user = JSON.parse(localStorage.getItem("rateit-user") || "{}"); } catch {}
  const [confirmed, setConfirmed] = useState(false);
  return <main className="app">
    <section className="page">
      <small>TELEGRAM · RATEIT</small>
      <h1 className="page-title">ЭТО <em>ТВОЙ АККАУНТ?</em></h1>
      <article className="card profile-card">
        <div className="profile-avatar">{(user.nickname || "R").slice(0,1).toUpperCase()}</div>
        <h2>{user.nickname || "Аккаунт RATEIT"}</h2>
        <p>Логин: {user.login_name || user.loginName || "—"}</p>
        <p>Почта: {user.email || "не указана"}</p>
        <p className="notice">Мы нашли аккаунт, привязанный к этому Telegram. Убедись, что это твой профиль.</p>
        {!confirmed ? <div className="editor-actions">
          <button className="primary" onClick={() => setConfirmed(true)}>ДА, ЭТО МОЙ АККАУНТ</button>
          <button className="secondary" onClick={() => { localStorage.removeItem("rateit-session"); localStorage.removeItem("rateit-user"); window.location.assign("/"); }}>НЕТ, ВЫЙТИ</button>
        </div> : <><p className="auth-notice">Аккаунт подтверждён.</p><button className="primary wide" onClick={() => window.location.assign("/")}>ПЕРЕЙТИ В RATEIT ↗</button></>}
      </article>
    </section>
  </main>;
}


type TestApplication = {id:number; nickname:string; hours:number; level:number; rank:string; clan:string; reason:string; confidence:number; stage:"review"|"correct"|"edited"|"accepted"|"rejected"; correctedNickname:string; correctedHours:string};
const testApplicationsSeed: TestApplication[] = [
 {id:1,nickname:"Uproiz",hours:205,level:119,rank:"Gold 2",clan:"DEAF7_CLAN",reason:"Контрольный образец: проверить соответствие часов и профиля",confidence:92,stage:"review",correctedNickname:"Uproiz",correctedHours:"205"},
 {id:2,nickname:"Uproiz_",hours:205,level:119,rank:"Gold 2",clan:"DEAF7_CLAN",reason:"Похожий ник; возможный повтор одной и той же заявки",confidence:87,stage:"review",correctedNickname:"Uproiz_",correctedHours:"205"},
 {id:3,nickname:"[DEAF7]Uproiz",hours:25,level:119,rank:"Gold 2",clan:"DEAF7_CLAN",reason:"Часы сильно отличаются от контрольного профиля",confidence:96,stage:"review",correctedNickname:"[DEAF7]Uproiz",correctedHours:"25"},
 {id:4,nickname:"Upr0iz",hours:205,level:19,rank:"Gold 2",clan:"DEAF7_CLAN",reason:"Несогласованность уровня с остальными данными",confidence:84,stage:"review",correctedNickname:"Upr0iz",correctedHours:"205"},
 {id:5,nickname:"Uproiz",hours:250,level:119,rank:"Gold 2",clan:"DEAF7_CLAN",reason:"Возможное изменение значения часов на скриншоте",confidence:90,stage:"review",correctedNickname:"Uproiz",correctedHours:"250"},
 {id:6,nickname:"DEAF7 | Uproiz",hours:205,level:119,rank:"Silver 1",clan:"DEAF7_CLAN",reason:"Ранг не совпадает с контрольными данными",confidence:82,stage:"review",correctedNickname:"DEAF7 | Uproiz",correctedHours:"205"},
 {id:7,nickname:"Uproizツ",hours:520,level:119,rank:"Gold 2",clan:"DEAF7_CLAN",reason:"Необычное расхождение количества часов",confidence:94,stage:"review",correctedNickname:"Uproizツ",correctedHours:"520"},
 {id:8,nickname:"Uproiz",hours:205,level:119,rank:"Gold 2",clan:"—",reason:"Не отображается ожидаемый клан",confidence:76,stage:"review",correctedNickname:"Uproiz",correctedHours:"205"},
 {id:9,nickname:"Uproiz.official",hours:205,level:119,rank:"Gold 2",clan:"DEAF7_CLAN",reason:"Ник отличается от контрольного; возможная подмена",confidence:88,stage:"review",correctedNickname:"Uproiz.official",correctedHours:"205"},
 {id:10,nickname:"Uproiz",hours:2050,level:119,rank:"Gold 2",clan:"DEAF7_CLAN",reason:"Значение часов выглядит аномальным относительно образца",confidence:98,stage:"review",correctedNickname:"Uproiz",correctedHours:"2050"}
];

function RateitControl() {
 const [state,setState]=useState<"checking"|"allowed"|"denied">("checking");
 const [notice,setNotice]=useState("Проверяем Telegram-доступ…");
 const [applications,setApplications]=useState<TestApplication[]>(testApplicationsSeed);
 const [adminToken,setAdminToken]=useState("");
 const [selectedId,setSelectedId]=useState(1);
 const [editNickname,setEditNickname]=useState("Uproiz");
 const [editHours,setEditHours]=useState("205");
 const [message,setMessage]=useState("После решения заявка исчезнет из очереди, а её статус останется в базе данных.");
 const selected=applications.find(item=>item.id===selectedId) ?? applications[0];
 const update=async(id:number,patch:Partial<TestApplication>)=>{if(patch.stage==="accepted"||patch.stage==="rejected"){try{const response=await fetch(`https://rateit-api-6chg.onrender.com/api/v1/admin/verification/${id}/decision`,{method:"POST",headers:{"content-type":"application/json",authorization:`Bearer ${adminToken}`},body:JSON.stringify({decision:patch.stage})});const data=await response.json();if(!response.ok)throw new Error(data.error||"Не удалось сохранить решение.");setApplications(items=>items.filter(item=>item.id!==id));setSelectedId(current=>current===id?(applications.find(item=>item.id!==id)?.id??0):current);setMessage("Решение сохранено в базе данных. Заявка удалена из очереди.");}catch(error){setMessage(error instanceof Error?error.message:"Ошибка сохранения.");}return;}setApplications(items=>items.map(item=>item.id===id?{...item,...patch}:item));};
 useEffect(()=>{
  const telegram=(window as any).Telegram?.WebApp;
  telegram?.ready?.(); telegram?.expand?.();
  const initData=telegram?.initData as string|undefined;
  if(!initData){setState("denied");setNotice("Открой RATEIT CONTROL через Telegram-бота @Rateit_accept_bot.");return;}
  fetch("https://rateit-api-6chg.onrender.com/api/v1/admin/telegram/session",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({initData})})
   .then(async response=>{const data=await response.json();if(!response.ok)throw new Error(data.error||"Нет доступа.");setAdminToken(data.token);const queueResponse=await fetch("https://rateit-api-6chg.onrender.com/api/v1/admin/verification/pending",{headers:{authorization:`Bearer ${data.token}`}});const queueData=await queueResponse.json();if(!queueResponse.ok)throw new Error(queueData.error||"Не удалось загрузить очередь.");if(Array.isArray(queueData.applications)&&queueData.applications.length){setApplications(queueData.applications.map((row:any)=>({id:Number(row.id),nickname:row.nickname,hours:Number(row.hours),level:Number(row.level??0),rank:row.rank??"—",clan:row.clan??"—",reason:row.review_reason??"",confidence:90,stage:"review" as const,correctedNickname:row.nickname,correctedHours:String(row.hours)})));setSelectedId(Number(queueData.applications[0].id));}else{setApplications([]);setSelectedId(0);}setState("allowed");setNotice("Telegram-аккаунт администратора подтверждён.");})
   .catch(error=>{setState("denied");setNotice(error instanceof Error?error.message:"Не удалось проверить доступ.");});
 },[]);
 useEffect(()=>{setEditNickname(selected.correctedNickname);setEditHours(selected.correctedHours);},[selectedId]);
 const reviewed=applications.filter(item=>item.stage==="accepted"||item.stage==="rejected").length;
 return <main className="app control-shell">
  <header><a className="logo">RATE<span>IT</span> CONTROL</a><span className="online">ADMIN</span></header>
  <section className="page control-page">
   <small>SECURE MODERATION · TELEGRAM MINI APP</small>
   <h1 className="page-title">RATEIT <em>CONTROL</em></h1>
   <article className="card control-card">
    <div className={state==="allowed"?"control-status good":"control-status"}>{state==="checking"?"ПРОВЕРКА ДОСТУПА":state==="allowed"?"ДОСТУП ПОДТВЕРЖДЁН":"ДОСТУП ЗАКРЫТ"}</div>
    <p>{notice}</p>
    {state==="allowed"&&<>
     <div className="test-banner"><b>ОЧЕРЕДЬ ПРОВЕРКИ</b><span>Решения сохраняются в базе данных</span></div>
     <div className="review-summary"><div><b>{applications.length}</b><span>В очереди</span></div><div><b>{reviewed}</b><span>Решено в этой сессии</span></div><div><b>{applications.length}</b><span>Заявок загружено</span></div></div>
     <div className="review-layout">
      <div className="review-list"><h2>ПОДОЗРИТЕЛЬНЫЕ ЗАЯВКИ</h2>
       {applications.map(item=><button key={item.id} className={selectedId===item.id?"review-item selected":"review-item"} onClick={()=>setSelectedId(item.id)}>
        <span className="review-avatar">{item.nickname.slice(0,1).toUpperCase()}</span><span className="review-item-main"><b>#{String(item.id).padStart(2,"0")} · {item.nickname}</b><small>{item.hours} ч · ур. {item.level} · {item.rank}</small></span><i className={item.stage==="accepted"?"approved":item.stage==="rejected"?"rejected":""}>{item.stage==="accepted"?"ПРИНЯТА":item.stage==="rejected"?"ОТКЛОНЕНА":"ПРОВЕРКА"}</i>
       </button>)}
      </div>
      {selected&&<div className="review-detail"><div className="review-detail-top"><small>ЗАЯВКА #{String(selected.id).padStart(2,"0")} · ТЕСТ</small><span>{selected.confidence}%</span></div>
       <div className="review-profile"><div className="review-avatar large">{selected.nickname.slice(0,1).toUpperCase()}</div><div><h2>{selected.nickname}</h2><p>{selected.clan}</p></div></div>
       <div className="review-metrics"><div><small>ЧАСЫ</small><b>{selected.hours} ч</b></div><div><small>УРОВЕНЬ</small><b>{selected.level}</b></div><div><small>РАНГ</small><b>{selected.rank}</b></div></div>
       <p className="review-reason"><b>ПРИЧИНА ПРОВЕРКИ</b><br/>{selected.reason}</p>
       {selected.stage==="review"&&<><p className="review-question">Результат распознавания верный?</p><div className="review-actions"><button className="primary" onClick={()=>update(selected.id,{stage:"correct"})}>ПРАВИЛЬНО</button><button className="secondary" onClick={()=>update(selected.id,{stage:"correct"})}>НЕПРАВИЛЬНО</button></div><p className="hint">Для теста обе кнопки открывают следующий шаг проверки.</p></>}
       {selected.stage==="correct"&&<><p className="review-question">Распознавание подтверждено. Выбери решение:</p><div className="review-actions"><button className="primary" onClick={()=>update(selected.id,{stage:"accepted"})}>ПРИНЯТЬ ЗАЯВКУ</button><button className="danger" onClick={()=>update(selected.id,{stage:"rejected"})}>ОТКЛОНИТЬ ЗАЯВКУ</button></div></>}
       {selected.stage==="edited"&&<><p className="review-question">Данные исправлены. Выбери решение:</p><div className="review-actions"><button className="primary" onClick={()=>update(selected.id,{stage:"accepted"})}>ПРИНЯТЬ ЗАЯВКУ</button><button className="danger" onClick={()=>update(selected.id,{stage:"rejected"})}>ОТКЛОНИТЬ ЗАЯВКУ</button></div></>}
       {selected.stage==="accepted"&&<div className="decision accepted">ТЕСТОВАЯ ЗАЯВКА ПРИНЯТА</div>}
       {selected.stage==="rejected"&&<div className="decision denied">ТЕСТОВАЯ ЗАЯВКА ОТКЛОНЕНА</div>}
       {selected.stage==="correct"&&<><label className="review-edit-label">НИКНЕЙМ<input value={editNickname} onChange={event=>setEditNickname(event.target.value)} /></label><label className="review-edit-label">ЧАСЫ<input inputMode="numeric" value={editHours} onChange={event=>setEditHours(event.target.value.replace(/\D/g,"").slice(0,5))} /></label><button className="primary wide" disabled={!editNickname.trim()||!editHours} onClick={()=>update(selected.id,{correctedNickname:editNickname.trim(),correctedHours:editHours,stage:"edited"})}>ИЗМЕНИТЬ</button></>}
      </div>}
     </div>
     <p className="review-footnote">{message}</p>
    </>}
   </article>
  </section>
 </main>;
}


function LegalPage({kind}:{kind:"privacy"|"terms"}) {
 const privacy=kind==="privacy";
 return <main className="app">
  <header><a className="logo" href="/">RATE<span>IT</span></a><a className="login-trigger" href="/">НА ГЛАВНУЮ ↗</a></header>
  <section className="page">
   <small>RATEIT · ПРАВОВАЯ ИНФОРМАЦИЯ</small>
   <h1 className="page-title">{privacy?<>ПОЛИТИКА <em>КОНФИДЕНЦИАЛЬНОСТИ</em></>:<>УСЛОВИЯ <em>ИСПОЛЬЗОВАНИЯ</em></>}</h1>
   <article className="card legal-card">
    <p className="hint">Дата последнего обновления: 22 декабря 2026 года</p>
    {privacy?<>
     <p>Эта Политика объясняет, какие данные обрабатывает RATEIT, зачем они нужны и какие возможности доступны пользователю. Используя RATEIT, вы можете передавать данные, описанные ниже. Если вы не согласны с этой Политикой, не создавайте аккаунт и прекратите использование сервиса.</p>
     <h2>1. Какие данные мы обрабатываем</h2>
     <ul>
      <li><b>Данные аккаунта:</b> игровой никнейм RATEIT, логин, адрес электронной почты и хэш пароля. Сам пароль в открытом виде не сохраняется.</li>
      <li><b>Данные входа через сторонние сервисы:</b> идентификатор учётной записи и базовые сведения профиля, которые передаёт Google или Telegram при авторизации. Пароли этих сервисов RATEIT не получает.</li>
      <li><b>Игровой профиль:</b> Standoff 2 ID, указанные игровые часы, рейтинг ELO, уровень и статистика, если соответствующие функции используются.</li>
      <li><b>Данные игрового взаимодействия:</b> сведения о друзьях, приглашениях, командах, очереди подбора, матчах и результатах, когда эти функции доступны.</li>
      <li><b>Проверочные материалы:</b> сведения и изображения, которые пользователь отправляет для подтверждения игрового профиля или часов, если такая функция используется.</li>
      <li><b>Технические данные:</b> информация, которая может попадать в журналы работы сервера при обращениях к сервису, например время запроса, адрес сети и технические сведения о запросе.</li>
     </ul>
     <h2>2. Для чего используются данные</h2>
     <p>Данные нужны для создания и защиты аккаунта, авторизации, отображения профиля, расчёта рейтинга, подбора игроков, работы социальных функций, проверки игровых сведений, предотвращения злоупотреблений, поддержки пользователей и обеспечения стабильной работы RATEIT.</p>
     <h2>3. Сторонние поставщики</h2>
     <p>Для работы сервиса могут использоваться Google и Telegram для входа, Render для размещения приложения и API, а также Neon для хранения данных. Эти поставщики обрабатывают технические данные в рамках предоставления своих услуг и собственных документов о конфиденциальности. При переходе к ним действуют их правила.</p>
     <h2>4. Хранение и защита</h2>
     <p>Данные аккаунта хранятся, пока аккаунт необходим для работы сервиса, либо дольше, если это требуется для безопасности, разрешения споров или выполнения закона. Срок хранения технических журналов и проверочных материалов может отличаться. Мы применяем разумные технические и организационные меры защиты, однако ни один способ передачи или хранения данных не гарантирует абсолютную безопасность.</p>
     <h2>5. Передача данных</h2>
     <p>Данные могут обрабатываться поставщиками инфраструктуры и авторизации, а также передаваться, если это необходимо для защиты пользователей, расследования злоупотреблений или выполнения законных требований. RATEIT не предлагает продажу персональных данных пользователей.</p>
     <h2>6. Ваши возможности</h2>
     <p>Вы можете обновлять доступные сведения профиля в настройках RATEIT. По вопросам доступа, исправления или удаления персональных данных, а также прекращения использования аккаунта, обратитесь к оператору сервиса по контактам, указанным в разделе 8. Некоторые сведения могут сохраняться на ограниченный срок, если это необходимо для безопасности или предусмотрено законом.</p>
     <h2>7. Дети и подростки</h2>
     <p>Если вы не достигли возраста, в котором по законам вашей страны можете самостоятельно соглашаться на обработку персональных данных, используйте RATEIT только с разрешения родителя или законного представителя. Родитель или представитель может обратиться по контактам ниже с вопросом о данных несовершеннолетнего.</p>
     <h2>8. Оператор и обращения</h2>
     <p>Оператор сервиса RATEIT: <b>[УКАЖИТЕ ИМЯ ИЛИ НАЗВАНИЕ ОПЕРАТОРА]</b>. Контактный адрес для вопросов о персональных данных: <b><a href="mailto:lfxlxlix@gmail.com">lfxlxlix@gmail.com</a></b>. Telegram для связи: <b><a href="https://t.me/auiqn" target="_blank" rel="noreferrer">@auiqn</a></b>. До публикации укажите имя или название оператора сервиса.</p>
     <h2>9. Изменения</h2>
     <p>Политика может обновляться при изменении функций или требований закона. Новая редакция публикуется на этой странице с обновлённой датой.</p>
    </>:<>
     <p>Настоящие Условия регулируют использование сайта и сервисов RATEIT, включая аккаунты, игровые профили, рейтинг, социальные функции и подбор матчей. Создавая аккаунт или используя сервис, вы соглашаетесь соблюдать эти Условия.</p>
     <h2>1. О сервисе</h2>
     <p>RATEIT — платформа для игровых профилей, рейтинга и взаимодействия игроков Standoff 2. Набор функций может меняться. Отдельные элементы могут быть тестовыми или демонстрационными; если функция обозначена как демо, она не является реальным игровым матчем и не изменяет официальный игровой аккаунт.</p>
     <h2>2. Аккаунт</h2>
     <p>Указывайте достоверные данные, храните средства входа в безопасности и не передавайте аккаунт другим лицам. Вы отвечаете за действия, совершённые через ваш аккаунт, если иное не предусмотрено применимым законом. Не создавайте аккаунты от имени другого человека без разрешения.</p>
     <h2>3. Допустимое использование</h2>
     <ul>
      <li>Не используйте сервис для мошенничества, угроз, травли, спама или нарушения прав других людей.</li>
      <li>Не пытайтесь получить несанкционированный доступ к аккаунтам, данным, API или инфраструктуре.</li>
      <li>Не отправляйте поддельные игровые сведения, чужие материалы без разрешения или вредоносный контент.</li>
      <li>Не вмешивайтесь в работу рейтинга, подбора матчей и проверочных процедур.</li>
      <li>Соблюдайте правила и применимое законодательство.</li>
     </ul>
     <h2>4. Игровые данные и модерация</h2>
     <p>Пользователь отвечает за корректность предоставленных им сведений. RATEIT может проверять данные, отклонять неподтверждённые заявки, ограничивать функции или приостанавливать доступ при подозрении на злоупотребление, нарушении Условий или угрозе безопасности. Рейтинг и результаты могут корректироваться при обнаружении ошибок или недостоверных данных.</p>
     <h2>5. Сторонние сервисы</h2>
     <p>Для авторизации и инфраструктуры могут использоваться Google и Telegram, Render и Neon. RATEIT не управляет их работой и не отвечает за доступность или правила сторонних сервисов. Использование таких сервисов также регулируется их собственными условиями.</p>
     <h2>6. Интеллектуальная собственность</h2>
     <p>Название, оформление, программный код и материалы RATEIT принадлежат их правообладателям либо используются на законных основаниях. Не копируйте и не распространяйте их способом, нарушающим права правообладателей. Права на Standoff 2 и связанные игровые материалы принадлежат соответствующим правообладателям; RATEIT не заявляет о принадлежности к ним.</p>
     <h2>7. Доступность и ответственность</h2>
     <p>Сервис предоставляется в текущем состоянии и может временно быть недоступен из-за обновлений, ошибок или проблем инфраструктуры. В пределах, допускаемых законом, RATEIT не гарантирует отсутствие перебоев и не отвечает за косвенные потери, возникшие из-за невозможности использования сервиса. Эти Условия не ограничивают права потребителей и иные права, которые нельзя ограничить законом.</p>
     <h2>8. Ограничение или закрытие аккаунта</h2>
     <p>Вы можете прекратить использование RATEIT. При существенном нарушении Условий или угрозе безопасности доступ к отдельным функциям или аккаунту может быть ограничен. Запросы об удалении аккаунта и связанных персональных данных направляйте по контактам из Политики конфиденциальности.</p>
     <h2>9. Несовершеннолетние</h2>
     <p>Если вы не достигли возраста, в котором можете самостоятельно принимать эти Условия по законам вашей страны, используйте RATEIT только с разрешения родителя или законного представителя.</p>
     <h2>10. Изменения и связь</h2>
     <p>Условия могут обновляться при изменении сервиса или законодательства. Продолжение использования после публикации новой редакции означает согласие с ней, если применимое законодательство допускает такой порядок. По вопросам использования сервиса: <b><a href="mailto:lfxlxlix@gmail.com">lfxlxlix@gmail.com</a></b>. Telegram: <b><a href="https://t.me/auiqn" target="_blank" rel="noreferrer">@auiqn</a></b>.</p>
    </>}
    <p className="hint">Документы подготовлены как базовый проект для RATEIT. Перед публичным запуском замените поля в квадратных скобках и проверьте текст с учётом страны регистрации оператора и законодательства, применимого к пользователям.</p>
    <div className="review-actions"><a className="secondary" href="/privacy">КОНФИДЕНЦИАЛЬНОСТЬ</a><a className="secondary" href="/terms">УСЛОВИЯ</a></div>
   </article>
  </section>
  <footer className="legal-footer"><a href="/">RATEIT</a><span>© 2026 RATEIT</span></footer>
 </main>;
}

export default function App() {
  const [active, setActive] = useState<Tab>("Главная");
  const isPrivacyPath = window.location.pathname === "/privacy";
  const isTermsPath = window.location.pathname === "/terms";
  const isControlPath = window.location.pathname === "/control";
  const isRegistrationPath = window.location.pathname === "/registration";
  const isAccountConfirmPath = window.location.pathname === "/Is-this-your-account";
  const [authOpen, setAuthOpen] = useState(isRegistrationPath);
  const [authMode, setAuthMode] = useState<AuthMode>(isRegistrationPath ? "register" : "login");
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(localStorage.getItem("rateit-session")));
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ticket = params.get("oauth_ticket");
    const oauthError = params.get("oauth_error");
    if (oauthError) {
      window.history.replaceState({}, "", window.location.pathname);
      window.alert(oauthError);
      return;
    }
    if (!ticket) return;
    window.history.replaceState({}, "", window.location.pathname);
    fetch("https://rateit-api-6chg.onrender.com/api/v1/auth/oauth/exchange", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ticket })
    }).then(async response => {
      const data = await response.json() as { token?: string; user?: unknown; error?: string };
      if (!response.ok || !data.token) throw new Error(data.error || "Не удалось завершить вход Google.");
      localStorage.setItem("rateit-session", data.token);
      if (data.user) localStorage.setItem("rateit-user", JSON.stringify(data.user));
      window.location.assign("/");
    }).catch(error => window.alert(error instanceof Error ? error.message : "Ошибка входа Google."));
  }, []);
  useEffect(() => {
    const syncAuthState = () => setIsAuthenticated(Boolean(localStorage.getItem("rateit-session")));
    window.addEventListener("storage", syncAuthState);
    window.addEventListener("focus", syncAuthState);
    return () => {
      window.removeEventListener("storage", syncAuthState);
      window.removeEventListener("focus", syncAuthState);
    };
  }, []);
  if (isPrivacyPath) return <LegalPage kind="privacy" />;
  if (isTermsPath) return <LegalPage kind="terms" />;
  if (isAccountConfirmPath) return <TelegramAccountConfirm />;
  if (isControlPath) return <RateitControl />;
  const content = active === "Главная" ? <Home go={setActive} /> : active === "Играть" ? <Play /> : active === "Друзья" ? <Friends /> : active === "История" ? <History /> : <Profile />;
  return <main className="app">
    <header><a className="logo" onClick={() => setActive("Главная")}>RATE<span>IT</span></a><div className="online">● ПРОЕКТ В РАЗРАБОТКЕ</div><div className="header-actions">{!isAuthenticated && <><button className="login-trigger" onClick={() => { setAuthMode("login"); setAuthOpen(true); }}>ВОЙТИ ↗</button><button className="login-trigger" onClick={() => { setAuthMode("register"); setAuthOpen(true); }}>ЗАРЕГИСТРИРОВАТЬСЯ ↗</button></>}<button className="avatar" onClick={() => setActive("Профиль")}>R</button></div></header>
    {content}
    {authOpen && <AuthPanel initialMode={authMode} close={() => { setAuthOpen(false); if (isRegistrationPath) window.location.assign("/"); }} />}
    <footer className="legal-footer"><a href="/privacy">Политика конфиденциальности</a><a href="/terms">Условия использования</a><span>© 2026 RATEIT</span></footer>
    <nav aria-label="Основная навигация">{tabs.map((t, i) => <button key={t} aria-current={active === t ? "page" : undefined} className={active === t ? "active" : ""} onClick={() => setActive(t)}><strong>{["⌂", "♧", "+", "▤", "◉"][i]}</strong>{t}</button>)}</nav>
  </main>;
}