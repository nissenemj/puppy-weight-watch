import { describe, expect, it } from "vitest";
import { catalogDiet, visibleFreeFrom, supportsDietClaimsIn } from "./catalogDiet";
import { singleFoodRelation, type DogFood } from "@/services/dogFoodService";

const base: DogFood = {
  id: "1", product_code: "TEST", manufacturer: "Test", name: "Test",
  food_type: "Kuiva", nutrition_type: "Täysravinto", dosage_method: "Ei_Tietoa", created_at: "",
};
const noWheat = {id:"2",dog_food_id:"1",allergen_type:"free_from" as const,allergen_name:"Vehnä",created_at:""};
describe("ruokaluettelon ruokavaliomerkinnät", () => {
  it("lukee nykyisen ravintotietueen sekä vanhan listamuodon", () => {
    const n = {wheat_free:true};
    expect(singleFoodRelation(n)).toEqual(n);
    expect(singleFoodRelation([n])).toEqual(n);
    expect(singleFoodRelation([])).toBeUndefined();
    expect(singleFoodRelation(null)).toBeUndefined();
  });
  it("lukee erilliset vehnätön- ja allergeenimerkinnät", () => {
    expect(catalogDiet({...base, special_features:[" Vehnätön "]}).wheatFree).toBe(true);
    expect(catalogDiet({...base, allergens:[noWheat]}).wheatFree).toBe(true);
    expect(catalogDiet({...base, special_features:["Viljaton"]}).wheatFree).toBe(true);
  });
  it("pitää puuttuvan tiedon ja gluteenittomuuden erillään vehnättömyydestä", () => {
    expect(catalogDiet(base).wheatFree).toBe(false);
    expect(catalogDiet({...base,special_features:["Gluteeniton"]}).wheatFree).toBe(false);
    expect(catalogDiet({...base,special_features:["Vehnätön"],ingredients:"kaura, riisi"}).grainFree).toBe(false);
  });
  it("estää ristiriitaiset ainesosa- ja allergeeniväitteet", () => {
    const conflicting = {...base,allergens:[noWheat],special_features:["Viljaton"], ingredients:"kana, täysjyvävehnäjauho"};
    expect(catalogDiet(conflicting)).toMatchObject({wheatFree:false,grainFree:false});
    expect(visibleFreeFrom(conflicting)).toEqual([]);
    expect(catalogDiet({...base,product_code:"FF-HE",allergens:[noWheat]}).wheatFree).toBe(false);
  });
  it("säilyttää kaurareseptin vehnättömänä ja piilottaa vanhan viljattomuusväitteen", () => {
    const oats = {...base, manufacturer:"Jahti&Vahti", product_code:"JV_PUPPY", special_features:["Viljaton","Vehnätön"]};
    expect(catalogDiet(oats)).toMatchObject({wheatFree:true,grainFree:false});
    expect(supportsDietClaimsIn(oats,"Aiempi, viljaton vaihtoehto")).toBe(false);
  });
  it("tunnistaa vain tarkistetun kuivaruoan samannimisistä vaihtoehdoista", () => {
    const acana = {...base,manufacturer:"Acana",name:"Acana Puppy & Junior",product_code:"ACANA_PUPPY"};
    expect(catalogDiet(acana)).toMatchObject({grainFree:true,wheatFree:true});
    expect(catalogDiet({...acana,food_type:"Märkä"}).wheatFree).toBe(false);
  });
});
