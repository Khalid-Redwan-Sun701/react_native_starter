import {Account, Client, Databases} from 'react-native-appwrite';

export const client = new Client();
client.setEndpoint("https://sgp.cloud.appwrite.io/v1");
client.setProject('691014a60016cc3f7663');
client.setPlatform("co.khalidtech.habittracker")

export const account = new Account(client);
export const databases = new Databases(client);