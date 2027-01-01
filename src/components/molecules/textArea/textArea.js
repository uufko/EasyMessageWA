import {Image, Text, View} from 'react-native';
import { UTextWindow } from '../../atoms/uTextWindow/uTextWindow';
import { UImage } from '../../atoms/uImage/uImage';
import { useDispatch, useSelector } from 'react-redux';
import { Images } from '../../../assets/images/images';
import { UserDevice } from '../../metarials/userDevice';
import { message, setChoosenText, setChosenText, setCurrentMessageId, setCurrentMessageText, setEditTextWindow, setEncodeMessage, setMessage, setMessageAll } from '../../../redux/numberSlice';
import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Style } from './style';

export const TextArea = () =>{
const {theme,currentMessage,message,encodeMessage} = useSelector((state)=>state.counter)
const dispatch = useDispatch()
const iconHeight = UserDevice.deviceHeight*.04

useEffect(()=>{
        getCurrentMessageId()
        getAllMessage()
        
    },[])

useEffect(()=>{
        sendCurrentMessageId()
        
        message[currentMessage.id] == undefined ?
        null : dispatch(setEncodeMessage(message[currentMessage.id].text))
        
        
    },[currentMessage.id])

    

    const sendCurrentMessageId = async ()=>{
        await AsyncStorage.setItem("messageId", currentMessage.id)
        
    }
    const getCurrentMessageId = async ()=>{
        id = await AsyncStorage.getItem("messageId")
        dispatch(setCurrentMessageId(id))
        
    }

const getAllMessage = async ()=>{
        gelen = await AsyncStorage.getItem("message")
        gelenJSON =  JSON.parse(gelen)
        dispatch(setMessageAll( gelenJSON ?? message))
        
    }

    
    return(
        <View style={Style.viewStyle}>
            <UImage 
            onPress={()=>(dispatch(setCurrentMessageId("0")),sendCurrentMessageId()) }
            source={theme == true ? Images.darkNotIcon: Images.lightNotIcon} height={UserDevice.deviceHeight*.035}/>
        
        <UImage height={iconHeight}
        onPress={()=>(dispatch(setCurrentMessageId("1"))
        
        )}
        source={theme == true ?
        (currentMessage.id == "1" ? Images.dark1Icon :Images.light1Icon):
        (currentMessage.id == "1" ? Images.light1Icon :Images.dark1Icon)
    }/>
        <UImage height={iconHeight}
        onPress={()=>(dispatch(setCurrentMessageId("2")))}
        source={theme == true ?
        (currentMessage.id == "2" ? Images.dark2Icon :Images.light2Icon):
        (currentMessage.id == "2" ? Images.light2Icon :Images.dark2Icon)
    }/>
        <UImage height={iconHeight}
        onPress={()=>(dispatch(setCurrentMessageId("3")))}
        source={theme == true ?
        (currentMessage.id == "3" ? Images.dark3Icon :Images.light3Icon):
        (currentMessage.id == "3" ? Images.light3Icon :Images.dark3Icon)
    }/>
        <UImage height={iconHeight}
        onPress={()=>(dispatch(setCurrentMessageId("4")))}
       source={theme == true ?
        (currentMessage.id == "4" ? Images.dark4Icon :Images.light4Icon):
        (currentMessage.id == "4" ? Images.light4Icon :Images.dark4Icon)
    }/>
        <UImage 
        disabled={currentMessage.id=="0"}
        onPress={()=>{dispatch(setEditTextWindow())}} 
        source={theme == true ? Images.darkEditIcon: Images.lightEditIcon} height={UserDevice.deviceHeight*.035}/>
        </View>
    )
}