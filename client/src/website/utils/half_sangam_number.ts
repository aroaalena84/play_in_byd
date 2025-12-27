const Half_sangam_number = {
    openAnk: Array.from({ length: 10 }, (_, i) => i), // 0-9
    // Generate closeAnk from "000" to "999"
    closeAnk: Array.from({ length: 1000 }, (_, i) => i.toString().padStart(3, '0'))
}

export default Half_sangam_number