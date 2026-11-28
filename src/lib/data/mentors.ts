import { getMentorData } from "./store";
import type { MainMentor, MinorMentor } from "@/types/mentors";

export async function getMentors(): Promise<{ main: MainMentor[]; minor: MinorMentor[] }> {
  return getMentorData();
}
