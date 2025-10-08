

export interface Task {
  key: string;
  value: {
    Title: string;
    Description: string;
    Day: string;
  };
}
export const screens = {
    HomePage:'HomePage',
    AddData:'AddData',
};

export let data:Task[] = [];
