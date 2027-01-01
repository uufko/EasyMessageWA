import {createSlice} from '@reduxjs/toolkit';
import {Linking} from 'react-native';

const NumberSlice = createSlice({
  name: 'counter',
  initialState: {
    phoneNumber: '',
    phoneList: [],
    localNumber: '',
    theme: false,
    editTextWindow:false,
    currentMessage:{id:"0",text:""},
    message:[
      {id:"0" ,text:""},
      {id:"1" ,text:"Hi! I hope your day is going wonderfully. I just wanted to send you a quick message because you’ve been on my mind."},
      {id:"2" ,text:"The weather outside is so nice today, I’m thinking of going for a walk and enjoying some fresh air. I hope your day is going well too."},
      {id:"3" ,text:"I was thinking of you and wanted to send a message. Even though life is busy, sometimes a short “hello” can make someone’s day."},
      {id:"4" ,text:"Let’s grab a coffee and have a long chat. Talking with you always feels great and lifts my spirits!"}

    ],
    encodeMessage:"Test"
  },
  reducers: {
    setPhoneNumber(state, data) {
      state.phoneNumber = data.payload;
    },
    refresh(state, data) {
      state.phoneNumber = '';
    },
    setLocalNumber(state, data) {
      if (data.payload[0] == '+') {
        state.localNumber = data.payload;
      } else {
        state.localNumber = `+${data.payload}`;
      }
    },
    addPhoneList(state, data) {
      
      if (state.phoneList.length == 10) {
        state.phoneList.pop();
      }

      (state.phoneList).some (item => item._phone === (data.payload)._phone) == true ? 

      
      (state.phoneList.splice(state.phoneList.findIndex(index => index._phone == data.payload._phone),1),
      state.phoneList.unshift(data.payload))
      
      :
       
      state.phoneList.unshift(data.payload);
    },
    storagePhoneList(state, data) {
      data.payload == null ? null : (state.phoneList = data.payload);
    },
    storageLocalCode(state, data) {
      if (data.payload == null) {
        state.localNumber = '+90';
      } else {
        state.localNumber = data.payload;
      }
    },
    deletePhoneList(state, data) {
      state.phoneList.splice(data.payload, 1);
    },
    setTheme(state, data) {
      state.theme = !data.payload;
    },
    onPressWhatsappIcon(state, data) {
      //Linking.openURL(`https://wa.me/${state.phoneList[data.payload]._phone}`);
      state.currentMessage.id == 0 ? 
          Linking.openURL(`https://wa.me/${state.phoneList[data.payload]._phone}`) : 
          Linking.openURL(`https://wa.me/${state.phoneList[data.payload]._phone}?text=${state.encodeMessage}`)
    },
    setImageState(state, data) {
      state.phoneList[data.payload]._imageState =
        !state.phoneList[data.payload]._imageState;
    },
    setEditTextWindow(state,data){
      state.editTextWindow=!state.editTextWindow
    },
    setCurrentMessageText(state,data){
      state.currentMessage.text=data.payload
      
    },
    setCurrentMessageId(state,data){
      state.currentMessage.id=data.payload
      
    },
    setMessage(state, action) {
      state.message[state.currentMessage.id].text = action.payload  
      state.encodeMessage = action.payload
    },
    setMessageAll(state,data){
    state.message=data.payload
    },
    setEncodeMessage(state,data){
    state.encodeMessage=encodeURIComponent(data.payload)
    
    
    }
  },
});

export const {
  setImageState,
  onPressWhatsappIcon,
  setPhoneNumber,
  addPhoneList,
  setLocalNumber,
  refresh,
  storagePhoneList,
  storageLocalCode,
  deletePhoneList,
  setTheme,
  editTextWindow,setEditTextWindow,chosenText,setChosenText,currentText,setCurrentText, setMessage,setMessageAll,
  setCurrentMessageText,setCurrentMessageId,message,encodeMessage,setEncodeMessage
} = NumberSlice.actions;
export default NumberSlice;
