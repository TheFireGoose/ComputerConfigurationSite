$(function () {
    function calculate() {
        let total = 0;
        let installments = Number($("#installments").val());
        let budget = $("#budget").val().trim();
        let completeSetTotal = 0;
        let discount = 0;
        let completeItemCount = 0;
        
        $("#package").empty();
        $("#budgetError").text("");
        $("#budgetWarning").text("");
        $("#compatibility").text("");

        // Start the total
        $(".part option:selected").each(function () {
            if ($(this).val() != "") {
                total += Number($(this).attr("data-price"));
            }
        });


        // Add accessories and complete-set discount
        $(".accessory:checked").each(function () {
            total += Number($(this).attr("data-price"));
            if ($(this).attr("data-discount") == "tak") {
                completeSetTotal += Number($(this).attr("data-price"));
                completeItemCount++;
            }
        });

        if (completeItemCount >= 3) {
            discount = completeSetTotal * 0.05;
            total -= discount;
            $("#discountField").text("Rabat za komplet: " + discount + " zł");
        } else {
            $("#discountField").text("");
        }


        // Display total and installment
        $("#total").text("Suma za wszystkie elementy: " + total + " zł");
        $("#installmentAmount").text("Rata miesieczna: " + (total / installments).toFixed(2) + " zł");

        // Display selected package
        $(".part option:selected").each(function () {
            if ($(this).val() != "") {
                $("#package").append("<li>" + $(this).val() + "</li>");
            }
        });

        $(".accessory:checked").each(function () {
            $("#package").append("<li>" + $(this).val() + "</li>");
        });

        // Check budget
        if (budget != "") {
            if (isNaN(budget) || Number(budget) <= 0) {
                $("#budgetError").text("Budzet musi byc liczba").css("color", "red");
            } else if (total > Number(budget)) {
                $("#budgetWarning").text("Przekroczono budzet").css("color", "red");
            }
        }
        
        // Check all pairs and compare manufacturer compatibility
        let parts = ["cpu", "motherboard", "psu", "gpu", "ram", "drive"];
        let partNames = ["Procesor", "Plyta glowna", "Zasilacz", "Karta graficzna", "RAM", "Dysk"];
        let errors = "";
        let pairCount = 0;
        let cpuSocket = $("#cpu option:selected").attr("data-base");
        let motherboardSocket = $("#motherboard option:selected").attr("data-base");

        if (cpuSocket && motherboardSocket && cpuSocket !== motherboardSocket) {
            errors += "Procesor i plyta glowna sa niezgodne<br>";
            $(".part").not("#cpu, #motherboard").attr("disabled", true);
        } else {
            $(".part").attr("disabled", false);
        }

        for(let i = 0; i < parts.length; i++){
            for(let j = i + 1; j < parts.length; j++){
                if($("#" + parts[i]).val() != "" && $("#" + parts[j]).val() != ""){
                    pairCount++;
                    let a = Number($("#" + parts[i] + " option:selected").attr("data-grade"));
                    let b = Number($("#" + parts[j] + " option:selected").attr("data-grade"));

                    if(a - b >= 3){
                        errors += partNames[j] + " jest za slaby w porownaniu z: " + partNames[i] + "<br>";
                    } else if(b - a >= 3){
                        errors += partNames[i] + " jest za slaby w porownaniu z: " + partNames[j] + "<br>";
                    }
                }
            }
        }

        $("#compatibility").html("");
        if(errors != ""){
            $("#compatibility").html(errors).css("color", "red");
        } else if(pairCount > 0){
            $("#compatibility").text("Wszystkie elementy sa zgodne").css("color", "green");
        }

        if ($("#package li").length > 0) {
            $("#summary").show();
        } else {
            $("#summary").hide();
        }
    }


    // Configure a package based on grade and budget, including CPU and motherboard compatibility
     $("#configure").click(function(){
        let availableBudget = Number($("#budget").val());
        let found = false;

        $(".accessory:checked").each(function(){
            availableBudget -= Number($(this).attr("data-price"));
        });
        
        for(let level = 5; level >= 1 && !found; level--){
            let total = 0;
            let cpuBase = $("#cpu option:selected").attr("data-base");

            $("#motherboard option").each(function () {
                if ($(this).val() != "" && $(this).attr("data-base") == cpuBase && Number($(this).attr("data-grade")) <= level) {
                    $("#motherboard").val($(this).val());
                }
            });
            $(".part").each(function () {
                let highestGrade = 0;
                $(this).find("option").each(function () {
                    let grade = Number($(this).attr("data-grade"));
                    if ($(this).val() != "" && grade <= level && grade > highestGrade) {
                        highestGrade = grade;
                        $(this).closest("select").val($(this).val());
                    }
                });
            });

            $(".part option:selected").each(function(){
                total += Number($(this).attr("data-price"));
            });

           
            if(total <= availableBudget){
                found = true;
            }
        }

        if(found){
            let remainingBudget = availableBudget;
            $(".part option:selected").each(function(){
                remainingBudget -= Number($(this).attr("data-price"));
            });
            $(".accessory:not(:checked)").each(function(){
                let price = Number($(this).attr("data-price"));
                if(price <= remainingBudget){
                    $(this).prop("checked", true);
                    remainingBudget -= price;
                }
            });
            $("#recommendation").text("Dobrano zestaw").css("color", "green");
        } else if(availableBudget < 0){
            $("#recommendation").text("Podaj budzetu").css("color", "red");
            resetConfiguration();
        } else {
            $(".part").val("");
            $(".accessory").prop("checked", false);
            $("#recommendation").text("Za maly budzet").css("color", "red");
        }

        $("#gpu").change();
        calculate();
    });

    // Set a preset configuration
    function setConfiguration(cpu, motherboard, psu, gpu, ram, drive, accessories = []) {
        $("#cpu").val(cpu)
        $("#motherboard").val(motherboard)
        $("#psu").val(psu)
        $("#gpu").val(gpu)
        $("#ram").val(ram)
        $("#drive").val(drive)
        $(".accessory").prop("checked", false)

        accessories.forEach(function (accessoryName) {
            $('.accessory[value="' + accessoryName + '"]').prop("checked", true);
        });
        $("#recommendation").text("");
    }


    function resetConfiguration() {
            $("select").each(function () {
                $(this).prop("selectedIndex", 0).change();
            });
            $(".accessory").prop("checked", false);
            $("#budget").val("");
            $("#preview").attr("src", "");
            $("#recommendation").text("");
            calculate();
        }

    // Recalculate on changes
    $(".part, .accessory, #installments").change(function () {
        calculate();
    });

    $("#budget").on("input", function () {
        calculate();
    });

    // Reset the configuration
    $("#reset").click(function () {
        resetConfiguration();
    });


    // Change the graphics card preview
    $("#gpu").change(function () {
        let image = $("#gpu option:selected").attr("data-img");
        let $preview = $("#preview");

        if (image) {
            $preview.attr("src", "img/" + image).prop("hidden", false);
        } else {
            $preview.attr("src", "").prop("hidden", true);
        }
    });

    
    // Set preset configurations
    $("#office").click(function () {
        setConfiguration(
            "Intel i3 - 450 zł",
            "Gigabyte H610M (Intel) - 350 zł",
            "SilentiumPC Elementum E2 550W - 220 zł",
            "RTX 4060 - 1400 zł",
            "16 GB RAM - 250 zł",
            "SSD 512 GB - 200 zł",
            ["Monitor - 900 zł", "Klawiatura - 250 zł", "Mysz - 150 zł"]
        );
        calculate()
        $("#gpu").change();
    });

    $("#gaming").click(function () {
        setConfiguration(
            "Ryzen 5 - 950 zł",
            "ASUS TUF Gaming B650-PLUS (AMD) - 850 zł",
            "Corsair RM750e 750W Gold - 520 zł",
            "RTX 4070 - 2800 zł",
            "32 GB RAM - 480 zł",
            "SSD 1 TB - 350 zł",
            ["Monitor - 900 zł", "Klawiatura - 250 zł", "Mysz - 150 zł", "Sluchawki - 200 zł"]
        );
        calculate()
        $("#gpu").change();
    });

    $("#streaming").click(function () {
        setConfiguration(
            "Intel i7 - 1750 zł",
            "MSI MAG Z790 Tomahawk (Intel) - 1150 zł",
            "Pure Power 12 M 850W Gold - 650 zł",
            "RTX 4090 - 8500 zł",
            "64 GB RAM - 950 zł",
            "SSD 2 TB - 650 zł",
            ["Monitor - 900 zł", "Klawiatura - 250 zł", "Mysz - 150 zł", "Sluchawki - 200 zł", "Kamera - 180 zł"]
        );
        calculate()
        $("#gpu").change();
    });
});