import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage,persist } from 'zustand/middleware';
import { Product } from '../../products/types';
type State={items:Product[];hydrated:boolean;setHydrated:(v:boolean)=>void;add:(p:Product)=>void;remove:(id:number)=>void;toggle:(p:Product)=>void;has:(id:number)=>boolean};
export const useFavouriteStore=create<State>()(persist((set,get)=>({items:[],hydrated:false,setHydrated:v=>set({hydrated:v}),add:p=>set(s=>s.items.some(x=>x.id===p.id)?s:{items:[p,...s.items]}),remove:id=>set(s=>({items:s.items.filter(x=>x.id!==id)})),toggle:p=>get().has(p.id)?get().remove(p.id):get().add(p),has:id=>get().items.some(x=>x.id===id)}),{name:'shopease-favourites-v1',storage:createJSONStorage(()=>AsyncStorage),partialize:s=>({items:s.items}),onRehydrateStorage:()=>s=>s?.setHydrated(true)}));
