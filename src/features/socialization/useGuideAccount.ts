import { useState, createContext, useContext } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useDog } from "@/contexts/DogContext";
import { useObservations } from "./useObservations";

export type Profile = {
  id: string;
  name: string;
  breed?: string | null;
  user_id: string;
};
export function profileLabel(p: Profile, all: Profile[]) {
  const name = p.name.trim() || "Nimetön";
  const matches = all.filter(
    (d) =>
      d.name.trim().toLocaleLowerCase("fi") ===
      p.name.trim().toLocaleLowerCase("fi"),
  );
  return matches.length > 1
    ? name + " · " + (p.breed ? p.breed + " · " : "") + p.id.slice(-6)
    : name;
}
export function useGuideAccount(owner: string) {
  const { search } = useLocation();
  const navigate = useNavigate();
  const requested = new URLSearchParams(search).get("koira");
  function pick(id: string) {
    const params = new URLSearchParams(search);
    params.set("koira", id);
    navigate(
      { search: params.toString() },
      { replace: true, preventScrollReset: true },
    );
  }
  const [selectedBook, setBook] = useState("");
  const { setActiveDog, refreshDogs } = useDog();
  const profiles = useQuery({
    queryKey: ["guide-dogs", owner],
    enabled: !!owner,
    gcTime: 0,
    staleTime: 0,
    retry: false,
    networkMode: "always",
    queryFn: async ({ signal }) => {
      const r = await supabase
        .from("dogs")
        .select("id,name,breed,user_id,created_at")
        .eq("user_id", owner)
        .order("created_at")
        .order("id")
        .abortSignal(signal);
      if (r.error) throw Error("Koirien haku epäonnistui.");
      return r.data.filter((d) => d.user_id === owner);
    },
  });
  const dogs = profiles.data ?? [];
  const dog = requested
    ? dogs.find((d) => d.id === requested)
    : dogs.length === 1
      ? dogs[0]
      : undefined;
  const label = dog ? profileLabel(dog, dogs) : "";
  const dogId = dog?.id ?? "";
  const log = useObservations(owner, dogId);
  const library = useQuery({
    queryKey: ["guide-books", owner, dogId],
    enabled: !!owner && !!dogId,
    gcTime: 0,
    staleTime: 0,
    retry: false,
    networkMode: "always",
    queryFn: async ({ signal }) => {
      const r = await supabase
        .from("puppy_books")
        .select("id,title,owner_id,dog_id,puppy_id,birth_date")
        .eq("owner_id", owner)
        .order("created_at")
        .abortSignal(signal);
      if (r.error) throw Error("Kirjoja ei voitu avata.");
      return r.data.filter(
        (b) => b.owner_id === owner && (b.dog_id || b.puppy_id) === dogId,
      );
    },
  });
  const books = library.data ?? [];
  const book = books.find((b) => b.id === selectedBook) ?? books[0];
  function choose(id: string) {
    const target = dogs.find((d) => d.id === id);
    if (!target) return;
    pick(id);
    setBook("");
    setActiveDog({ ...target, created_at: target.created_at ?? "" });
  }
  async function createDog(name: string, id: string) {
    if (!name.trim() || !owner) throw Error("Anna koiralle nimi.");
    const r = await supabase
      .from("dogs")
      .insert({ id, user_id: owner, name: name.trim() })
      .select("id,user_id")
      .single();
    if (r.error && r.error.code !== "23505")
      throw Error(
        "Koiraa ei voitu lisätä. Tarkista yhteys ja yritä uudelleen.",
      );
    const list = await profiles.refetch();
    const created = list.data?.find((d) => d.id === id);
    if (!created)
      throw Error("Koiran tallennusta ei voitu vahvistaa. Päivitä koiralista.");
    pick(id);
    setActiveDog({ ...created, created_at: created.created_at ?? "" });
    void refreshDogs();
  }
  async function createBook(id: string) {
    if (!dog || !owner || book || library.isError || library.isPending)
      throw Error("Valitse ensin koira.");
    const r = await supabase
      .from("puppy_books")
      .insert({
        id,
        dog_id: dog.id,
        owner_id: owner,
        title: dog.name.trim().slice(0, 80) || "Oma pentukirja",
        privacy_settings: { visibility: "private" },
      })
      .select("id,dog_id,owner_id")
      .single();
    if (r.error && r.error.code !== "23505")
      throw Error("Kirjaa ei voitu luoda. Havaintosi säilyvät päiväkirjassa.");
    const list = await library.refetch();
    if (!list.data?.some((b) => b.id === id))
      throw Error("Tarkista kirjan tila päivittämällä sivu.");
    setBook(id);
  }
  if (!owner) return null;
  return {
    owner,
    dog,
    dogs,
    label,
    profiles,
    log,
    choose,
    createDog,
    createBook,
    book,
    books,
    library,
    setBook,
    unavailable: !!requested && !dog,
  };
}
export type Account = NonNullable<ReturnType<typeof useGuideAccount>>;
export const AccountContext = createContext<Account | null>(null);
export const useAccount = () => useContext(AccountContext);
