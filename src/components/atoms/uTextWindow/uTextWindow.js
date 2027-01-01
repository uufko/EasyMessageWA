import { Text, TouchableOpacity } from "react-native"
import { useSelector } from "react-redux"
import { Colors } from "../../metarials/colors"
import { UserDevice } from "../../metarials/userDevice"

export const UTextWindow = ({text,textLine,onPress}) => {
    const {theme} = useSelector((state)=>state.counter)
    return(
        <TouchableOpacity 
        onPress={onPress}
        style={{  flex:1,
            height:UserDevice.deviceHeight*.04,
        width:UserDevice.deviceWidht*.05, 
        justifyContent:"center", 
        alignContent:"center"}}>
            <Text style={{ textDecorationLine:textLine,fontFamily:"bont", fontSize:UserDevice.deviceHeight*.03 ,alignSelf:"center",color:theme==true ? Colors.textColor:Colors.lightTextColor}}>{text}</Text>
        </TouchableOpacity>
    )
}