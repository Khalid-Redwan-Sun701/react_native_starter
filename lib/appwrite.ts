import {Account, Client, Databases} from 'react-native-appwrite';

export const client = new Client();
client.setEndpoint("https://sgp.cloud.appwrite.io/v1");
client.setProject('691014a60016cc3f7663');
client.setPlatform("co.khalidtech.habittracker")

export const account = new Account(client);
export const databases = new Databases(client);
export const DATABASE_ID = process.env.EXPO_PUBLIC_DB_ID! ;
export const HABITS_COLLECTION_ID = process.env.EXPO_PUBLIC_HABITS_COLLECTION_ID!;
export const COMPLETIONS_COLLECTION_ID = process.env.EXPO_PUBLIC_COMPLETIONS_COLLECTION_ID!;