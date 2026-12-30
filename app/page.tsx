"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { Home, User, LayoutGrid, Briefcase, Wrench, Mail, Download, X, ArrowUp, Settings, ChevronLeft, ChevronRight, Plus, Trash2, Sun, Moon } from "lucide-react";
import { works } from "./works";

const nav = [["home","Home",Home],["about","About",User],["projects","Projects",LayoutGrid],["experience","Experience",Briefcase],["skills","Skills",Wrench],["contact","Contact",Mail]] as const;
const cats = ["Semua","Graphic Design","Social Media Design","Branding & Identity","Poster Design","UI/UX Design","Other Works"];
const cv = "/CV_Rifq_Nur_Fikr_Akmal.pdf";
const experience = [
  ["Graphic Designer","SahabatBerbagi.org (Zakat Sukses)","2026 – sekarang"],
  ["Kadiv Media Kreatif","HIMA TI STT NF","2026 – sekarang"],
  ["Kadiv Media Kreatif","LDMKM Grand Prix Cepat","2026"],
  ["Kadiv Media","Oscar 3.0","2026"],
  ["Media","Company Visit ke Red Hat","2026"],
  ["Staff Media Kreatif","HIMA TI STT NF","2025 – 2026"],
  ["Kadiv Media","Musyawarah Besar HIMA TI","2025"],
  ["Kadiv IT Support","Big Tech Vol.4","2025"],
  ["Mentor","Ospek Jurusan Teknik Informatika","2025"],
  ["Staff Fundraising","Oscar 2.0","2025"],
];
const skills: Record<string,string[]> = {
  "Tools desain": ["Adobe Photoshop","Figma","Canva"],
  "Teknis": ["MySQL","Python","HTML","Artificial Intelligence"],
  "Soft skill": ["Bahasa Inggris","Public speaking","Berani mencoba","Mau belajar lebih","Mudah berbaur","Cepat beradaptasi"],
};
const contacts = [
  ["Email","rifqnur06@gmail.com","mailto:rifqnur06@gmail.com"],
  ["WhatsApp","+62 823-1037-7071","https://wa.me/6282310377071"],
  // Tambahkan Instagram, LinkedIn, Behance: ["Instagram","@akun","https://instagram.com/akun"],
];

export default function Page() {
  const [cat, setCat] = useState("Semua");
  const [cardRun, setCardRun] = useState(0);
  const [slideDirection, setSlideDirection] = useState(1);
  const [open, setOpen] = useState<(typeof works)[number] | null>(null);
  const [active, setActive] = useState("home");
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [editor, setEditor] = useState(false);
  const [workList, setWorkList] = useState<(typeof works)[number][]>(works);
  const [profile, setProfile] = useState({ name: "Rifq Nur Fikr Akmal", role: "Graphic Designer", headline: "Turning ideas into visual stories.", bio: "Mahasiswa Teknik Informatika yang membuat poster, banner, dan konten media sosial. Berbasis di Depok, Indonesia, dan terbuka untuk kolaborasi.", avatar: "/profile.png", cv: "/CV_Rifq_Nur_Fikr_Akmal.pdf" });
  const [draft, setDraft] = useState({ title: "", src: "", category: "Graphic Design", year: "2026", desc: "", goal: "", concept: "", role: profile.role });
  const [adminLogged, setAdminLogged] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");
  const [publishStatus, setPublishStatus] = useState("");
  const [about, setAbout] = useState({ lead: "Saya mahasiswa semester lima di STT Terpadu Nurul Fikri. Perjalanan desain saya berjalan bersama organisasi: dari staff Media Kreatif HIMA TI pada 2025, menjadi kepala divisinya pada 2026, dan kini juga mendesain untuk SahabatBerbagi.org. Fokus saya pada poster digital, banner, dan grafis media sosial, ditambah minat pada analisis data dan frontend development.", education: [{name:"STT Terpadu Nurul Fikri",detail:"Teknik Informatika, 2024 – sekarang. IPS semester 4: 3,85. IPK: 3,66."},{name:"SMA Negeri 15 Depok",detail:"Ilmu Pengetahuan Sosial, 2021 – 2024."}], award: "Penghargaan 2026: Best Group, mata kuliah Artificial Intelligence." });
  const [experienceList, setExperienceList] = useState(experience.map(([role,organization,year]) => ({ role, organization, year })));
  const [skillsList, setSkillsList] = useState(skills);
  const [contactsList, setContactsList] = useState(contacts.map(([label,value,url]) => ({ label, value, url })));
  useEffect(() => {
    const saved = localStorage.getItem("portfolio-theme");
    const preferred = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    const initial = saved === "light" || saved === "dark" ? saved : preferred;
    setTheme(initial);
    document.documentElement.dataset.theme = initial;
  }, []);
  useEffect(() => {
    fetch("/api/admin/login").then(r => r.json()).then(d => setAdminLogged(Boolean(d.authenticated))).catch(() => {});
    fetch("/api/content").then(r => r.ok ? r.json() : null).then(data => {
      if (!data) return;
      if (data.profile) setProfile(data.profile);
      if (data.about) setAbout(data.about);
      if (data.experience) setExperienceList(data.experience);
      if (data.skills) setSkillsList(data.skills);
      if (data.contacts) setContactsList(data.contacts);
      if (data.works) setWorkList(data.works);
    }).catch(() => {});
  }, []);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll("section[id]").forEach(s => io.observe(s));
    return () => { clearTimeout(t); io.disconnect(); };
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open]);
  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    const applyTheme = () => {
      setTheme(next);
      document.documentElement.dataset.theme = next;
      localStorage.setItem("portfolio-theme", next);
    };

    const view = (document as Document & { startViewTransition?: (callback: () => void) => { finished: Promise<void> } }).startViewTransition;
    if (view) view.call(document, applyTheme);
    else applyTheme();
  };
  const chooseCategory = (c: string) => { setCat(c); setCardRun(run => run + 1); };
  const pick = (c: string) => { chooseCategory(c); document.getElementById("projects")?.scrollIntoView(); };
  const shown = workList.filter(w => cat === "Semua" || w.category === cat);
  const projectGroups = (cat === "Semua" ? cats.slice(1) : [cat])
    .map(category => ({ category, items: workList.filter(work => work.category === category) }))
    .filter(group => group.items.length > 0);
  const saveProfile = (next: typeof profile) => setProfile(next);
  const loginAdmin = async () => {
    setPublishStatus("");
    const passwordInput = document.querySelector<HTMLInputElement>("input[name='admin-password']");
    const password = passwordInput?.value || adminPassword;
    const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    if (response.ok) { setAdminLogged(true); setLoginOpen(false); setEditor(true); setAdminPassword(""); }
    else setPublishStatus("Password tidak sesuai.");
  };
  const publishContent = async () => {
    setPublishStatus("Menyimpan...");
    const response = await fetch("/api/content", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ profile, about, experience: experienceList, skills: skillsList, contacts: contactsList, works: workList }) });
    if (response.ok) setPublishStatus("Tersimpan ke GitHub. Deploy ulang akan dimulai otomatis.");
    else setPublishStatus("Gagal menyimpan. Periksa password, token, dan repository.");
  };
  const uploadImage = (file: File | undefined, onLoaded: (src: string) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onLoaded(String(reader.result));
    reader.readAsDataURL(file);
  };
  const saveWorks = (next: (typeof works)[number][]) => setWorkList(next);
  const addWork = () => {
    if (!draft.title.trim() || !draft.src.trim()) return;
    const next = [...workList, { ...draft, w: 900, h: 1125 }];
    saveWorks(next);
    setDraft({ title: "", src: "", category: "Graphic Design", year: "2026", desc: "", goal: "", concept: "", role: profile.role });
  };
  const moveWork = (direction: number) => {
    setSlideDirection(direction);
    if (!open) return;
    const index = shown.findIndex(w => w.src === open.src);
    if (index < 0) return;
    setOpen(shown[(index + direction + shown.length) % shown.length]);
  };
  const links = nav.map(([id,label,Icon]) => (
    <a key={id} href={`#${id}`} className={`navlink ${active === id ? "on" : ""}`}><Icon size={20}/><span>{label}</span></a>
  ));

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>{loading && (
        <motion.div className="loader" aria-label="Memuat" initial={{opacity:1}} exit={{opacity:0,scale:1.04}} transition={{duration:.55}}>
          <div className="loader-mark"><motion.span initial={{scaleX:0}} animate={{scaleX:1}} transition={{duration:.9,ease:"easeInOut"}}/>RIFQ<span>.</span></div>
          <motion.p initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{delay:.25}}>Creating visual stories</motion.p>
          <div className="loader-bar"><motion.i initial={{x:"-100%"}} animate={{x:"250%"}} transition={{duration:1.1,repeat:Infinity,ease:"easeInOut"}}/></div>
        </motion.div>
      )}</AnimatePresence>
      <aside className="side">
        <div className="panel"><p className="brand">Rifq.</p>{links}</div>
        <div className="panel grow"><h2 className="lib">Your Library</h2>
          {cats.slice(1).map(c => <button key={c} onClick={() => pick(c)} className={`libitem ${cat === c ? "on" : ""}`}>{c}<small>{workList.filter(w => w.category === c).length} karya</small></button>)}
        </div>
      </aside>
      <nav className="bottom">{links}</nav>
      <main>
        <header className="top"><a href="#projects">Karya</a><a href="#contact">Hubungi saya</a><button className="theme-toggle" type="button" onClick={toggleTheme} aria-label={`Ganti ke mode ${theme === "dark" ? "terang" : "gelap"}`} title={`Mode ${theme === "dark" ? "gelap" : "terang"}`}>{theme === "dark" ? <Sun size={18}/> : <Moon size={18}/>}</button></header>
        <section id="home" className="hero">
          <motion.div className="avatar" initial={{opacity:0, y:18, scale:.96}} animate={{opacity:1, y:0, scale:1}} transition={{duration:.65,ease:[.22,1,.36,1]}}><Image src={profile.avatar} alt={profile.name} fill priority sizes="600px" unoptimized/></motion.div>
          <motion.div initial="hidden" animate="show" variants={{hidden:{}, show:{transition:{staggerChildren:.09}}}}>
            <motion.p variants={{hidden:{opacity:0,y:14},show:{opacity:1,y:0}}}>{profile.name}, {profile.role}</motion.p>
            <motion.h1 variants={{hidden:{opacity:0,y:24},show:{opacity:1,y:0}}}>{profile.headline}</motion.h1>
            <motion.p className="muted" variants={{hidden:{opacity:0,y:14},show:{opacity:1,y:0}}}>{profile.bio}</motion.p>
            <div className="row"><a className="btn" href="#projects">Explore my work</a><a className="btn ghost" href={profile.cv || cv} download><Download size={18}/>Download CV</a></div>
          </motion.div>
        </section>
        <motion.section id="about" initial={{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.15}} transition={{duration:.55,ease:[.22,1,.36,1]}}><h2>About me</h2>
          <p className="lead">{about.lead}</p>
          <div className="two">{about.education.map(item => <div key={item.name}><h3>{item.name}</h3><p className="muted">{item.detail}</p></div>)}</div>
          <p className="muted">{about.award}</p>
        </motion.section>
        <motion.section id="projects" initial={{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.08}} transition={{duration:.55,ease:[.22,1,.36,1]}}><h2>My projects</h2>
          <div className="chips">{cats.map(c => <button key={c} aria-pressed={cat === c} onClick={() => chooseCategory(c)}>{c}</button>)}</div>
          {!shown.length && <p className="muted">Belum ada karya di kategori ini. Pilih “Semua” untuk melihat karya lain.</p>}
          <div className="work-gallery" key={`${cat}-${cardRun}`}>
            {projectGroups.map(({category, items}, groupIndex) => (
              <div className="category-gallery" key={category}>
                <motion.div className="category-heading" initial={{opacity:0,x:16}} whileInView={{opacity:1,x:0}} viewport={{once:true,amount:.25}} transition={{duration:.48,ease:[.22,1,.36,1]}}>
                  <span>{String(groupIndex + 1).padStart(2,"0")}</span><h3>{category}</h3><span>{items.length} KARYA</span>
                </motion.div>
                <motion.div className="grid" initial="hidden" whileInView="show" viewport={{once:true,amount:.12}} variants={{hidden:{},show:{transition:{staggerChildren:.08}}}}>
                  {items.map(w => (
                    <motion.button key={w.src} className="card" onClick={() => { setSlideDirection(1); setOpen(w); }} variants={{hidden:{opacity:0,x:18,scale:.985},show:{opacity:1,x:0,scale:1,transition:{duration:.48,ease:[.22,1,.36,1]}}}}>
                      <span className="thumb"><Image src={w.src} alt={w.title} fill sizes="(max-width:768px) 78vw, 25vw" unoptimized/></span>
                      <b>{w.title}</b><small>{w.category} · {w.year}</small>
                    </motion.button>
                  ))}
                </motion.div>
              </div>
            ))}
          </div>
        </motion.section>
        <motion.section id="experience" initial={{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.15}} transition={{duration:.55,ease:[.22,1,.36,1]}}><h2>Experience</h2>
          <ol className="tracks">{experienceList.map((item,i) => <li key={item.role+item.organization}><span>{i+1}</span><div><b>{item.role}</b><small>{item.organization}</small></div><time>{item.year}</time></li>)}</ol>
        </motion.section>
        <motion.section id="skills" initial={{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.15}} transition={{duration:.55,ease:[.22,1,.36,1]}}><h2>Skills &amp; tools</h2>
          {Object.entries(skillsList).map(([k,v]) => <div key={k}><h3>{k}</h3><ul className="tags">{v.map(s => <li key={s}>{s}</li>)}</ul></div>)}
        </motion.section>
        <motion.section id="contact" initial={{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.15}} transition={{duration:.55,ease:[.22,1,.36,1]}}><h2>Have a project in mind?<br/>Let’s create something great together.</h2>
          <div className="row">{contactsList.map(item => <a key={item.label} className="btn ghost" href={item.url} target="_blank" rel="noreferrer">{item.label}: {item.value}</a>)}</div>
        </motion.section>
      </main>
      <button className="editor-toggle" onClick={() => adminLogged ? setEditor(true) : setLoginOpen(true)} aria-label="Kelola portofolio"><Settings/></button>
      <a href="#home" className="up" aria-label="Kembali ke atas"><ArrowUp/></a>
      <AnimatePresence>{loginOpen && (
        <motion.div className="overlay login-overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={() => setLoginOpen(false)}>
          <motion.div className="login-box" initial={{scale:.92,y:18,opacity:0}} animate={{scale:1,y:0,opacity:1}} exit={{scale:.96,opacity:0}} onClick={e => e.stopPropagation()}>
            <small>AREA PEMILIK</small><h2>Masuk sebagai admin</h2>
            <label>Password<input name="admin-password" type="password" value={adminPassword} onChange={e => setAdminPassword(e.target.value)} onKeyDown={e => e.key === "Enter" && loginAdmin()} autoFocus/></label>
            {publishStatus && <p className="admin-status">{publishStatus}</p>}
            <button className="btn login-submit" onClick={loginAdmin}>Masuk</button>
          </motion.div>
        </motion.div>)}</AnimatePresence>
      <AnimatePresence>{editor && (
        <motion.div className="overlay editor-overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={() => setEditor(false)}>
          <motion.aside className="editor" initial={{x:"100%"}} animate={{x:0}} exit={{x:"100%"}} transition={{type:"spring", damping:28, stiffness:260}} onClick={e => e.stopPropagation()}>
            <div className="editor-head"><div><small>Konten portofolio</small><h2>Edit sendiri</h2></div><button className="close-inline" onClick={() => setEditor(false)} aria-label="Tutup"><X/></button></div>
            <label>Nama<input value={profile.name} onChange={e => saveProfile({...profile,name:e.target.value})}/></label>
            <label>Peran<input value={profile.role} onChange={e => saveProfile({...profile,role:e.target.value})}/></label>
            <label>Headline<input value={profile.headline} onChange={e => saveProfile({...profile,headline:e.target.value})}/></label>
            <label>Deskripsi<textarea value={profile.bio} onChange={e => saveProfile({...profile,bio:e.target.value})}/></label>
            <label>Foto profil<input value={profile.avatar} onChange={e => saveProfile({...profile,avatar:e.target.value})} placeholder="/works/nama-file.png atau https://..."/><input className="file-input" type="file" accept="image/*" onChange={e => uploadImage(e.target.files?.[0], avatar => saveProfile({...profile,avatar}))}/></label>
            <label>Link/unggah CV<input value={profile.cv} onChange={e => saveProfile({...profile,cv:e.target.value})} placeholder="/CV-nama.pdf atau https://..."/></label>
            <hr/><h3>About</h3>
            <label>Teks pembuka<textarea value={about.lead} onChange={e => setAbout({...about,lead:e.target.value})}/></label>
            <label>Penghargaan<input value={about.award} onChange={e => setAbout({...about,award:e.target.value})}/></label>
            <hr/><h3>Pendidikan</h3>
            {about.education.map((item,index) => <div className="editor-row" key={index}><label>Nama sekolah/universitas<input value={item.name} onChange={e => setAbout({...about,education:about.education.map((row,i) => i === index ? {...row,name:e.target.value} : row)})}/></label><label>Jurusan atau keterangan<textarea value={item.detail} onChange={e => setAbout({...about,education:about.education.map((row,i) => i === index ? {...row,detail:e.target.value} : row)})}/></label><button className="remove-row" type="button" onClick={() => setAbout({...about,education:about.education.filter((_,i) => i !== index)})}><Trash2 size={16}/> Hapus</button></div>)}
            <button className="add-row" type="button" onClick={() => setAbout({...about,education:[...about.education,{name:"",detail:""}]})}><Plus size={16}/> Tambah pendidikan</button>
            <hr/><h3>Experience</h3>
            {experienceList.map((item,index) => <div className="editor-row" key={index}><label>Peran atau jabatan<input value={item.role} onChange={e => setExperienceList(experienceList.map((row,i) => i === index ? {...row,role:e.target.value} : row))}/></label><label>Organisasi atau perusahaan<input value={item.organization} onChange={e => setExperienceList(experienceList.map((row,i) => i === index ? {...row,organization:e.target.value} : row))}/></label><label>Waktu<input value={item.year} onChange={e => setExperienceList(experienceList.map((row,i) => i === index ? {...row,year:e.target.value} : row))}/></label><button className="remove-row" type="button" onClick={() => setExperienceList(experienceList.filter((_,i) => i !== index))}><Trash2 size={16}/> Hapus</button></div>)}
            <button className="add-row" type="button" onClick={() => setExperienceList([...experienceList,{role:"",organization:"",year:""}])}><Plus size={16}/> Tambah pengalaman</button>
            <hr/><h3>Skills &amp; tools</h3>
            {Object.entries(skillsList).map(([category,items]) => <div className="editor-row" key={category}><label>{category}<input value={items.join(", ")} onChange={e => setSkillsList({...skillsList,[category]:e.target.value.split(",").map(s => s.trim()).filter(Boolean)})}/></label></div>)}
            <label>Tambah kategori baru<input placeholder="Contoh: Bahasa" onKeyDown={e => { if(e.key === "Enter" && e.currentTarget.value.trim()) { const name=e.currentTarget.value.trim(); setSkillsList({...skillsList,[name]:[]}); e.currentTarget.value=""; } }}/></label>
            <hr/><h3>Kontak</h3>
            {contactsList.map((item,index) => <div className="editor-row" key={index}><label>Nama kontak<input value={item.label} onChange={e => setContactsList(contactsList.map((row,i) => i === index ? {...row,label:e.target.value} : row))}/></label><label>Isi atau username<input value={item.value} onChange={e => setContactsList(contactsList.map((row,i) => i === index ? {...row,value:e.target.value} : row))}/></label><label>Tautan<input value={item.url} placeholder="mailto:, https://, atau https://wa.me/..." onChange={e => setContactsList(contactsList.map((row,i) => i === index ? {...row,url:e.target.value} : row))}/></label><button className="remove-row" type="button" onClick={() => setContactsList(contactsList.filter((_,i) => i !== index))}><Trash2 size={16}/> Hapus</button></div>)}
            <button className="add-row" type="button" onClick={() => setContactsList([...contactsList,{label:"",value:"",url:""}])}><Plus size={16}/> Tambah kontak</button>
            <hr/>
            <h3><Plus size={18}/> Tambah hasil design</h3>
            <label>Judul<input value={draft.title} onChange={e => setDraft({...draft,title:e.target.value})}/></label>
            <label>Gambar<input value={draft.src} onChange={e => setDraft({...draft,src:e.target.value})} placeholder="/works/nama-file.png atau https://..."/><input className="file-input" type="file" accept="image/*" onChange={e => uploadImage(e.target.files?.[0], src => setDraft({...draft,src}))}/></label>
            <div className="editor-grid"><label>Kategori<select value={draft.category} onChange={e => setDraft({...draft,category:e.target.value})}>{cats.slice(1).map(c => <option key={c}>{c}</option>)}</select></label><label>Tahun<input value={draft.year} onChange={e => setDraft({...draft,year:e.target.value})}/></label></div>
            <label>Deskripsi<textarea value={draft.desc} onChange={e => setDraft({...draft,desc:e.target.value})}/></label>
            <label>Tujuan<textarea value={draft.goal} onChange={e => setDraft({...draft,goal:e.target.value})}/></label>
            <button className="btn add-work" onClick={addWork}><Plus size={18}/> Tambahkan karya</button>
            <button className="btn publish-work" onClick={publishContent}>Publikasikan ke web</button>
            {publishStatus && <p className="admin-status">{publishStatus}</p>}
            <button className="reset-work" onClick={async () => { await fetch("/api/admin/login",{method:"DELETE"}); setAdminLogged(false); setEditor(false); }}>Keluar dari admin</button>
            <div className="work-manager">{workList.map(w => <div key={w.src}><span>{w.title}</span><button aria-label={`Hapus ${w.title}`} onClick={() => saveWorks(workList.filter(item => item.src !== w.src))}><Trash2 size={16}/></button></div>)}</div>
          </motion.aside>
        </motion.div>)}</AnimatePresence>
      <AnimatePresence>{open && (
        <motion.div className="overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={() => setOpen(null)}>
          <motion.div key={open.src} role="dialog" aria-modal="true" aria-label={open.title} className="modal" initial={{y:24,opacity:0,scale:.98}} animate={{y:0,opacity:1,scale:1}} exit={{y:16,opacity:0,scale:.98}} transition={{duration:.48,ease:[.16,1,.3,1]}} onClick={e => e.stopPropagation()}>
            <button autoFocus className="close" onClick={() => setOpen(null)} aria-label="Tutup"><X/></button>
            <button className="slide-nav prev" onClick={() => moveWork(-1)} aria-label="Karya sebelumnya"><ChevronLeft/></button>
            <button className="slide-nav next" onClick={() => moveWork(1)} aria-label="Karya berikutnya"><ChevronRight/></button>
            <motion.div key={open.src} className={`modal-media slide-${slideDirection > 0 ? "next" : "prev"}`} initial={{opacity:0,x:slideDirection > 0 ? 18 : -18,scale:.98}} animate={{opacity:1,x:0,scale:1}} exit={{opacity:0,x:slideDirection > 0 ? -18 : 18,scale:.98}} transition={{duration:.55,ease:[0.16,1,0.3,1]}}><Image src={open.src} alt={open.title} width={open.w} height={open.h} sizes="(max-width:768px) 100vw, 700px" quality={90} unoptimized/></motion.div>
            <div><h3>{open.title}</h3><p>{open.desc}</p>
              <dl><dt>Tujuan</dt><dd>{open.goal}</dd><dt>Konsep visual</dt><dd>{open.concept}</dd><dt>Peran</dt><dd>{open.role}</dd><dt>Kategori</dt><dd>{open.category}, {open.year}</dd></dl>
            </div>
          </motion.div>
        </motion.div>)}
      </AnimatePresence>
    </MotionConfig>
  );
}
