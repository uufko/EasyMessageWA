import { FlatList, Image, NativeModules, Text, TouchableOpacity, View } from "react-native"
import { Style } from "./style"
import { Images } from "../../../assets/images/images"
import { Dates } from "../../metarials/dates"
import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { setImageState } from "../../../redux/numberSlice"
//import Animated, { useSharedValue, withSpring, withTiming } from "react-native-reanimated"
import { UserDevice } from "../../metarials/userDevice"


export const UList = ({imageState,onPressImageState,onPressWhatsapp,_phone, _currentDay, _currentDayName, _currentHours, _currentMinute, _currentMonth,onPressDelete }) => {

    const [showButton, setShowButton] = useState(true)
    const {theme} = useSelector ((state) =>state.counter)
    const dispatch = useDispatch()
    
    return (
        <View style={[theme == true ? Style.viewStyle:Style.lightViewStyle]}>
            {imageState==true ? <TouchableOpacity onPress={onPressWhatsapp} style={Style.imageView}>
                <Image style={Style.imageStyle} source={Images.whatsappIcon} /></TouchableOpacity>:
                <TouchableOpacity style={Style.imageView} onPress={onPressDelete}>
                <Image style={Style.imageStyle} source={Images.deleteIcon} /></TouchableOpacity>}
            <TouchableOpacity style={Style.numberView} onPress={onPressImageState}>
                <Text style={theme == true ? Style.textStyle: Style.lightTextStyle}>{_phone}</Text></TouchableOpacity>
            <View style={Style.dateView}>
                <Text style={theme==true ? Style.dateTextStyle: Style.lightDateTextStyle}>{_currentDay} {Dates.Months[_currentMonth].tr}</Text>
                <Text style={theme==true ? Style.dateTextStyle: Style.lightDateTextStyle}>{Dates.Days[_currentDayName].tr}</Text>
                <Text style={theme==true ? Style.dateTextStyle: Style.lightDateTextStyle}>{_currentHours}:{_currentMinute}</Text></View>
        </View>
    )
}