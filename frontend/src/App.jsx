import React,{useState} from 'react';
const API='/api';
const specs={
 users:{fields:['name','email','password','role'],required:['name','email']},
 patients:{fields:['firstName','lastName','email','phone','dateOfBirth'],required:['firstName','lastName','email','phone']},
 dentists:{fields:['firstName','lastName','specialty','email'],required:['firstName','lastName','specialty','email']},
 appointments:{fields:['patient','dentist','appointmentDate','reason','status','notes'],required:['patient','appointmentDate','reason']}
};
export default function App(){
 const [token,setToken]=useState(''),[role,setRole]=useState(''),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[name,setName]=useState('');
 const [tab,setTab]=useState('home'),[items,setItems]=useState([]),[form,setForm]=useState({}),[editId,setEditId]=useState(''),[message,setMessage]=useState('');
 const [profile,setProfile]=useState(null),[publicDentists,setPublicDentists]=useState([]);
 React.useEffect(()=>{fetch(API+'/public/dentists').then(r=>r.json()).then(setPublicDentists).catch(()=>{});},[]);
 const [patients,setPatients]=useState([]),[dentists,setDentists]=useState([]);
 async function request(path,method='GET',body,auth=token){
  const response=await fetch(`${API}${path}`,{method,headers:{'Content-Type':'application/json',...(auth?{Authorization:`Bearer ${auth}`}:{})},...(body?{body:JSON.stringify(body)}:{})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw Error(data.message||`HTTP ${response.status}`);
  return data;
 }
 async function login(register=false){try{
  if(register){await request('/auth/register','POST',{name,email,password},'');setMessage('Registered. Now sign in.');return;}
  const result=await request('/auth/login','POST',{email,password},'');setToken(result.token);setRole(result.role);setMessage('Signed in');
  setProfile(await request('/users/me','GET',null,result.token)); await load('patients',result.token);
 }catch(e){setMessage(e.message);}}
 async function load(section=tab,auth=token){try{
 if(section==='users'&&role!=='admin'){setTab(section);setItems([]);setEditId('');setForm({});return;}
 if(section==='home'||section==='profile'){setTab(section);return;}
  const [rows,ps,ds]=await Promise.all([request('/'+section,'GET',null,auth),request('/patients','GET',null,auth),request('/dentists','GET',null,auth)]);
  setItems(rows);setPatients(ps);setDentists(ds);setTab(section);setForm({});setEditId('');setMessage('Data loaded');
 }catch(e){setMessage(e.message);}}
 function startEdit(item){setEditId(item._id);const next={};for(const f of specs[tab].fields){const value=item[f];next[f]=f==='appointmentDate'&&value?new Date(value).toISOString().slice(0,16):f==='dateOfBirth'&&value?String(value).slice(0,10):value&&typeof value==='object'?value._id||'':value||'';}setForm(next);}
 async function save(e){e.preventDefault();try{
  const payload={};for(const f of specs[tab].fields)if(!(tab==='users'&&editId&&f==='password')&&form[f]!==undefined&&form[f]!=='')payload[f]=form[f];
  await request('/'+tab+(editId?'/'+editId:''),editId?'PUT':'POST',payload);await load(tab);setMessage(editId?'Updated successfully':'Created successfully');
 }catch(e){setMessage(e.message);}}
 async function remove(id){if(!window.confirm('Delete this record?'))return;try{await request('/'+tab+'/'+id,'DELETE');await load(tab);setMessage('Deleted successfully');}catch(e){setMessage(e.message);}}
 function field(f){const options=f==='patient'?patients:f==='dentist'?dentists:null;
  if(tab==='users'&&editId&&f==='password')return null;
 return <label key={f}>{f}{options?<select value={form[f]||''} onChange={e=>setForm({...form,[f]:e.target.value})} required={specs[tab].required.includes(f)}><option value="">Choose {f}</option>{options.map(x=><option key={x._id} value={x._id}>{x.firstName} {x.lastName}</option>)}</select>:f==='role'?<select value={form[f]||'staff'} onChange={e=>setForm({...form,[f]:e.target.value})}><option>staff</option><option>admin</option></select>:f==='status'?<select value={form[f]||'scheduled'} onChange={e=>setForm({...form,[f]:e.target.value})}><option>scheduled</option><option>completed</option><option>cancelled</option></select>:<input type={f==='appointmentDate'?'datetime-local':f==='dateOfBirth'?'date':f==='email'?'email':f==='password'?'password':'text'} value={form[f]||''} required={specs[tab].required.includes(f)} onChange={e=>setForm({...form,[f]:e.target.value})}/>}</label>;
 }
 return <main><header><img src="/logo.png" alt="DentaCode Solutions logo"/><h1>DentaCode</h1><p>Dental Appointment Management System</p></header><p role="status">{message}</p>{!token?<><section><h2>Welcome to DentaCode</h2><p>Manage dental appointments, patients and dental professionals.</p><p>DentaCode helps dental clinics manage their daily operations efficiently in one place.</p><h3>Our dentists</h3>{publicDentists.length?publicDentists.map(d=><p key={d._id}>{d.firstName} {d.lastName} — {d.specialty}</p>):<p>No dentists listed yet.</p>}</section><section><h2>Sign in / Sign up</h2><label>Name (registration)<input value={name} onChange={e=>setName(e.target.value)}/></label><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)}/></label><button onClick={()=>login(false)}>Sign in</button><button onClick={()=>login(true)}>Sign up</button></section></>:<><nav>{['home',...Object.keys(specs),'profile'].map(s=><button aria-current={tab===s?'page':undefined} key={s} onClick={()=>load(s)}>{s==='profile'?'MyProfile':s}</button>)}<button onClick={()=>{setToken('');setProfile(null);setItems([]);setPassword('');setMessage('Signed out')}}>Sign out ({role})</button></nav>{tab==='home'?<section><h2>Dashboard</h2><p>Welcome {profile?.name}. Choose a module.</p></section>:tab==='profile'?<section><h2>MyProfile</h2><p>{profile?.name} — {profile?.email} ({role})</p><form onSubmit={async e=>{e.preventDefault();try{setProfile(await request('/users/me','PUT',{name:profile.name,email:profile.email}));setMessage('Profile updated')}catch(e){setMessage(e.message)}}}><label>Name<input required value={profile?.name||''} onChange={e=>setProfile({...profile,name:e.target.value})}/></label><label>Email<input required type="email" value={profile?.email||''} onChange={e=>setProfile({...profile,email:e.target.value})}/></label><button>Save profile</button></form></section>:<><section><h2>{tab}</h2>{tab==='users'&&role!=='admin'?<p>Administrator access required for user management.</p>:<form onSubmit={save}>{specs[tab].fields.map(field)}<button type="submit">{editId?'Update':'Create'}</button>{editId&&<button type="button" onClick={()=>{setEditId('');setForm({})}}>Cancel edit</button>}</form>}</section><section><h2>Records</h2>{items.length===0?<p>No records yet.</p>:<div className="table-wrap"><table><thead><tr>{specs[tab].fields.filter(f=>f!=='password').map(f=><th key={f}>{f}</th>)}<th>Actions</th></tr></thead><tbody>{items.map(item=><tr key={item._id}>{specs[tab].fields.filter(f=>f!=='password').map(f=><td key={f}>{typeof item[f]==='object'&&item[f]?`${item[f].firstName||''} ${item[f].lastName||''}`:String(item[f]??'')}</td>)}<td><button onClick={()=>startEdit(item)}>Edit</button><button onClick={()=>remove(item._id)}>Delete</button></td></tr>)}</tbody></table></div>}</section></>}</>}</main>;
}
