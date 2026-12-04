M.AutoInit();

// Push Notifications Section
$('#pushNotificationsForm').on('submit', function(e) {
    e.preventDefault();

    var title = $('#title').val();
    var body = $('#body').val();
    
    var err = 0;

    if (title != "" && body != "") {
        err;
    } else { 
        err = 1;
    }
   
    
    if (err == 0){
        
        // var loginAction = true
        
        $.ajax({
            type: 'POST',
            url: '../notifications/pushNotifications.php',
            data: { title: title, body: body},
            success: function(result){
                  
                if(result == 200){
                   
                    M.toast({html: 'Success!: Push Notifications sent successfully.', classes: 'successToast'});
                    
                } else if(result == 501) { 

                    M.toast({html: 'Error!: Failed to send push notifications.', classes: 'errorToast'});

                }
            }
        });
    } 
});