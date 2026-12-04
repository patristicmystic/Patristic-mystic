import React, {createContext,useContext,useState,useRef} from 'react';
const url=(process.env.EXPO_PUBLIC_SUPABASE_URL || '').replace(/\/$/,'');
const key=process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';
export type Session={access_token:string;user:{id:string;email?:string}};
export const configured=!!(url&&key);
let active:Session|null=null;
export const accessToken=()=>active?.access_token;
export async function api(path:string,method='GET',body?:unknown,token?:string){
 if(!configured) throw new Error('Account service is not configured.');
 const res=await fetch(url+path,{method,headers:{apikey:key,Authorization:`Bearer ${token||key}`,'Content-Type':'application/json',Prefer:'return=representation'},...(body===undefined?{}:{body:JSON.stringify(body)})});
 const raw=await res.text(); let data:any; try{data=raw?JSON.parse(raw):null;}catch{throw new Error('Unexpected server response.');}
 if(!res.ok) throw new Error(data?.msg||data?.message||data?.error_description||'Request failed. Sign in again if your session expired.');
 return data;
}
type Auth={session:Session|null; signIn:(email:string,password:string,register:boolean)=>Promise<string>; signOut:()=>void};
const Context=createContext<Auth|null>(null);
export function AuthProvider({children}:{children:React.ReactNode}){
 const [session,setSession]=useState<Session|null>(null); const busy=useRef(false);
 async function signIn(email:string,password:string,register:boolean){
  if(busy.current) return 'An account request is already running.'; busy.current=true;
  try{const data=await api(register?'/auth/v1/signup':'/auth/v1/token?grant_type=password','POST',{email,password});
  if(data?.access_token&&data?.user?.id){active=data;setSession(data);return 'Signed in.';}
  if(register)return 'Check your email to confirm your account, then sign in.';
  throw new Error('No session returned.');}finally{busy.current=false;}
 }
 function signOut(){const token=active?.access_token;active=null;setSession(null);if(token)void api('/auth/v1/logout','POST',undefined,token).catch(()=>{});}
 return <Context.Provider value={{session,signIn,signOut}}>{children}</Context.Provider>;
}
export function useAuth(){const a=useContext(Context);if(!a)throw new Error('Missing account provider');return a;}
