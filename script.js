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

    }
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
    }


    // Wywolanie funkcji przelicz
    $(".czesc, .dodatek, #raty").change(function () {
        przelicz();
    });

    $("#budzet").on("input", function () {
        przelicz();
    });


    // Zmiana obrazu karty graficznej
    $("#gpu").change(function () {
        let obrazek = $("#gpu option:selected").attr("data-img");
        $("#podglad").attr("src", "img/" + obrazek);
    });


    // Resetowanie konfiguracji
    $("#reset").click(function () {
        $("select").each(function () {
            $(this).prop("selectedIndex", 0).change();
        });
        $(".dodatek").prop("checked", false);
        $("#budzet").val("");
        $("#podglad").attr("src", "");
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