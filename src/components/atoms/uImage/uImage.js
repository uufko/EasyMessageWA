import { View,Text, TouchableOpacity, Image } from "react-native"
import { Style } from "./style"
import { useSelector } from "react-redux"
import { UserDevice } from "../../metarials/userDevice"

export const UImage =({onPress,source,backgroundColor,height=UserDevice.deviceHeight*.06,disabled})=>{
    const {theme,currentMessage} = useSelector((state)=>state.counter)
    return(
        <TouchableOpacity 
        disabled={disabled}
        onPress={onPress} 
        style={[Style.touchableStyle,{backgroundColor:backgroundColor,height:height}]}>
            <Image style={[Style.imageStyle,{height:height}]} source={source}/>
        </TouchableOpacity>
    )
}