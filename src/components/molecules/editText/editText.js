import { SafeAreaView, Text, TextInput, TouchableOpacity, View } from "react-native"
import { UserDevice } from "../../metarials/userDevice"
import { UTextWindow } from "../../atoms/uTextWindow/uTextWindow"
import { useDispatch, useSelector } from "react-redux"
import { setCurrentMessageText, setCurrentText, setEditTextWindow, setEncodeMessage, setMessage, setMessageAll, setMessageI, setMessageII ,setMessageIII,setMessageIV} from "../../../redux/numberSlice"
import { UText } from "../../atoms/uText/uText"
import { Colors } from "../../metarials/colors"
import { useEffect } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { USpace } from "../../atoms/uSpace/uSpace"
import { Style } from "./style"

export const EditText = ()=>{
    const {theme,currentMessage,message} = useSelector((state)=>state.counter)
    const dispatch = useDispatch()

useEffect(()=>{
        sendAllMessage()
    },[currentMessage.id])


    const sendAllMessage = async ()=>{
        await AsyncStorage.setItem("message", JSON.stringify(message)) 
    }
    
    
    return(
        <SafeAreaView style={[Style.viewStyle,{backgroundColor:theme == false ? 
        Colors.lightBackColor:Colors.backColor
        //"blue":"aqua"
        }]}>
           
        <UText  
        width={UserDevice.deviceWidht}
        height={UserDevice.deviceHeight*.2}
        text={"Edit Message"}/>
            
                     <TextInput 
                     multiline={true}
                     style={[Style.textInputStyle,{color: theme == false ? Colors.lightTextColor : Colors.textColor}]}
                                
                                 
                                 onChangeText={(e)=>{
                                    currentMessage.id==
                                    "0" ? dispatch(setMessage(e)):
                                    "1" ? dispatch(setMessage(e)):
                                    "2" ? dispatch(setMessage(e)):
                                    "3" ? dispatch(setMessage(e)):
                                    "4" ? dispatch(setMessage(e)):null
                                    }} 
                                 value={currentMessage.id==
                                    "0" ? message[currentMessage.id].text : 
                                    "1" ? message[currentMessage.id].text :
                                    "2" ? message[currentMessage.id].text :
                                    "3" ? message[currentMessage.id].text :
                                    "4" ? message[currentMessage.id].text :
                                    null
                                 }/>
            
            
            
            
            <TouchableOpacity  style={{
                backgroundColor:theme==true ? Colors.listColor:Colors.lightListColor,
                borderRadius:UserDevice.deviceHeight*.025,
                width:UserDevice.deviceWidht*.95
                }} onPress={()=>(

                sendAllMessage(),
                setEncodeMessage(message[currentMessage.id].text),
                dispatch(setEditTextWindow())
                
                
                )}>
                <UText 
                width={UserDevice.deviceWidht}
                height={UserDevice.deviceHeight*.13}
                text={"Close"}/>
            </TouchableOpacity>
            
        </SafeAreaView>
    )
}