$(function () {
    function przelicz() {
        let suma = 0;
        let raty = Number($("#raty").val());
        let budzet = $("#budzet").val().trim();
        let sumaKomplet = 0;
        let rabat = 0;
        let ileKomplet = 0;
        

        $("#zestaw").empty();
        $("#blad").text("");
        $("#ostrzezenie").text("");

        // Pocztek sumy 
        $(".czesc option:selected").each(function () {
            if ($(this).val() != "") {
                suma += Number($(this).attr("data-cena"));
            }
        });


        // Suma dodatkow i rabat za komplet
        $(".dodatek:checked").each(function () {
            suma += Number($(this).attr("data-cena"));
            if ($(this).attr("data-rabat") == "tak") {
                sumaKomplet += Number($(this).attr("data-cena"));
                ileKomplet++;
            }
        });

        if (ileKomplet >= 3) {
            rabat = sumaKomplet * 0.05;
            suma -= rabat;
            $("#rabat").text("Rabat za komplet: " + rabat + " zl");
        } else {
            $("#rabat").text("");
        }


        // Wyswietlanie sumy i raty
        $("#suma").text("Suma za wszystkie elementy: " + suma + " zł");
        $("#rata").text("Rata miesieczna: " + (suma / raty).toFixed(2) + " zl");

        // Wyswietlanie zestawu
        $(".czesc option:selected").each(function () {
            if ($(this).val() != "") {
                $("#zestaw").append("<li>" + $(this).val() + "</li>");
            }
        });

        $(".dodatek:checked").each(function () {
            $("#zestaw").append("<li>" + $(this).val() + "</li>");
        });

        // Sprawdzenie budzetu
        if (budzet != "") {
            if (isNaN(budzet) || Number(budzet) <= 0) {
                $("#blad").text("Budzet musi byc liczba").css("color", "red");
            } else if (suma > Number(budzet)) {
                $("#ostrzezenie").text("Przekroczono budzet").css("color", "red");
            }
        }
        
        // Sprawdzenie zgodnosci wszystkich par
        let czesci = ["cpu", "motherboard", "psu", "gpu", "ram", "dysk"];
        let nazwy = ["Procesor", "Plyta glowna", "Zasilacz", "Karta graficzna", "RAM", "Dysk"];
        let bledy = "";
        let pary = 0;
        let cpuBase = $("#cpu option:selected").attr("data-base");
        let motherboardBase = $("#motherboard option:selected").attr("data-base");

        if (cpuBase && motherboardBase && cpuBase !== motherboardBase) {
            bledy += "Procesor i plyta glowna sa niezgodne<br>";
            $(".czesc").not("#cpu, #motherboard").attr("disabled", true);
        } else {
            $(".czesc").attr("disabled", false);
        }

        for(let i = 0; i < czesci.length; i++){
            for(let j = i + 1; j < czesci.length; j++){
                if($("#" + czesci[i]).val() != "" && $("#" + czesci[j]).val() != ""){
                    pary++;
                    let a = Number($("#" + czesci[i] + " option:selected").attr("data-grade"));
                    let b = Number($("#" + czesci[j] + " option:selected").attr("data-grade"));

                    if(a - b >= 3){
                        bledy += nazwy[j] + " jest za slaby w porownaniu z: " + nazwy[i] + "<br>";
                    } else if(b - a >= 3){
                        bledy += nazwy[i] + " jest za slaby w porownaniu z: " + nazwy[j] + "<br>";
                    }
                }
            }
        }

        $("#zgodnosc").html("");
        if(bledy != ""){
            $("#zgodnosc").html(bledy).css("color", "red");
        } else if(pary > 0){
            $("#zgodnosc").text("Wszystkie elementy sa zgodne").css("color", "green");
        }

        if ($("#zestaw li").length > 0) {
            $("#podsumowanie").show();
        } else {
            $("#podsumowanie").hide();
        }
    }

     $("#dobierz").click(function(){
        let dostepne = Number($("#budzet").val());
        let znaleziono = false;

        $(".dodatek:checked").each(function(){
            dostepne -= Number($(this).attr("data-cena"));
        });
        
        for(let poziom = 5; poziom >= 1 && !znaleziono; poziom--){
            let suma = 0;
            let baseCpu = $("#cpu option:selected").attr("data-base");

            $("#motherboard option").each(function () {
                if ($(this).val() != "" && $(this).attr("data-base") == baseCpu && Number($(this).attr("data-grade")) <= poziom) {
                    $("#motherboard").val($(this).val());
                }
            });
            $(".czesc").each(function () {
                let najGrade = 0;
                $(this).find("option").each(function () {
                    let grade = Number($(this).attr("data-grade"));
                    if ($(this).val() != "" && grade <= poziom && grade > najGrade) {
                        najGrade = grade;
                        $(this).closest("select").val($(this).val());
                    }
                });
            });

            $(".czesc option:selected").each(function(){
                suma += Number($(this).attr("data-cena"));
            });

           
            if(suma <= dostepne){
                znaleziono = true;
            }
        }

        if(znaleziono){
            let zostalo = dostepne;
            $(".czesc option:selected").each(function(){
                zostalo -= Number($(this).attr("data-cena"));
            });
            $(".dodatek:not(:checked)").each(function(){
                let cena = Number($(this).attr("data-cena"));
                if(cena <= zostalo){
                    $(this).prop("checked", true);
                    zostalo -= cena;
                }
            });
            $("#rekomendacja").text("Dobrano zestaw").css("color", "green");
        } else if(dostepne < 0){
            $("#rekomendacja").text("Podaj budzetu").css("color", "red");
            Reset();
        } else {
            $(".czesc").val("");
            $(".dodatek").prop("checked", false);
            $("#rekomendacja").text("Za maly budzet").css("color", "red");
        }

        $("#gpu").change();
        przelicz();
    });

    // Funkcja ustawiajaca konfiguracje
    function ustaw(cpu, motherboard, psu, gpu, ram, dysk, dodatki = []) {
        $("#cpu").val(cpu)
        $("#motherboard").val(motherboard)
        $("#psu").val(psu)
        $("#gpu").val(gpu)
        $("#ram").val(ram)
        $("#dysk").val(dysk)
        $(".dodatek").prop("checked", false)

        dodatki.forEach(function (nazwa) {
            $('.dodatek[value="' + nazwa + '"]').prop("checked", true);
        });
        $("#rekomendacja").text("");
    }


    function Reset() {
            $("select").each(function () {
                $(this).prop("selectedIndex", 0).change();
            });
            $(".dodatek").prop("checked", false);
            $("#budzet").val("");
            $("#podglad").attr("src", "");
            $("#rekomendacja").text("");
            przelicz();
        }

    // Wywolanie funkcji przelicz
    $(".czesc, .dodatek, #raty").change(function () {
        przelicz();
    });

    $("#budzet").on("input", function () {
        przelicz();
    });

    // Resetowanie konfiguracji
    $("#reset").click(function () {
        Reset();
    });


    // Zmiana obrazu karty graficznej
    $("#gpu").change(function () {
        let obrazek = $("#gpu option:selected").attr("data-img");
        let $podglad = $("#podglad");

        if (obrazek) {
            $podglad.attr("src", "img/" + obrazek).prop("hidden", false);
        } else {
            $podglad.attr("src", "").prop("hidden", true);
        }
    });

    
    // Ustawienie gotowych konfiguracji
    $("#biuro").click(function () {
        ustaw(
            "Intel i3 - 450 zl",
            "Gigabyte H610M (Intel) - 350 zl",
            "SilentiumPC Elementum E2 550W - 220 zl",
            "RTX 4060 - 1400 zl",
            "16 GB RAM - 250 zl",
            "SSD 512 GB - 200 zl",
            ["Monitor - 900 zl", "Klawiatura - 250 zl", "Mysz - 150 zl"]
        );
        przelicz()
        $("#gpu").change();
    });

    $("#gaming").click(function () {
        ustaw(
            "Ryzen 5 - 950 zl",
            "ASUS TUF Gaming B650-PLUS (AMD) - 850 zl",
            "Corsair RM750e 750W Gold - 520 zl",
            "RTX 4070 - 2800 zl",
            "32 GB RAM - 480 zl",
            "SSD 1 TB - 350 zl",
            ["Monitor - 900 zl", "Klawiatura - 250 zl", "Mysz - 150 zl", "Sluchawki - 200 zl"]
        );
        przelicz()
        $("#gpu").change();
    });

    $("#streaming").click(function () {
        ustaw(
            "Intel i7 - 1750 zl",
            "MSI MAG Z790 Tomahawk (Intel) - 1150 zl",
            "Pure Power 12 M 850W Gold - 650 zl",
            "RTX 4090 - 8500 zl",
            "64 GB RAM - 950 zl",
            "SSD 2 TB - 650 zl",
            ["Monitor - 900 zl", "Klawiatura - 250 zl", "Mysz - 150 zl", "Sluchawki - 200 zl", "Kamera - 180 zl"]
        );
        przelicz()
        $("#gpu").change();
    });
});